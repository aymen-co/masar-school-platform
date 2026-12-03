import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, XCircle } from 'lucide-react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import { scheduleLabel } from '../../lib/format.js';

const fmt = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export default function StudentExamsPage({ exams, actions, setPage, notify }) {
  const [stage, setStage] = useState('list');
  const [activeExam, setActiveExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [qIndex, setQIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [lastResult, setLastResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const timerRef = useRef(null);

  const startExam = async (summary) => {
    try {
      const exam = await actions.loadExam(summary.id);
      setActiveExam(exam);
      setAnswers({});
      setQIndex(0);
      setSecondsLeft(exam.durationMinutes * 60);
      setStage('taking');
    } catch {
      notify('تعذّر تحميل الامتحان.');
    }
  };

  const submitExam = async () => {
    clearInterval(timerRef.current);
    setBusy(true);
    try {
      const result = await actions.submitExam(activeExam.id, answers);
      setLastResult(result);
      setStage('result');
    } catch {
      notify('تعذّر تسليم الامتحان، جرّب تاني.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (stage !== 'taking') return undefined;
    timerRef.current = setInterval(() => {
      setSecondsLeft((value) => {
        if (value <= 1) {
          clearInterval(timerRef.current);
          submitExam();
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [stage]);

  if (stage === 'list') {
    return (
      <div>
        <PageHeader title="الامتحانات" desc="امتحاناتك المتاحة" />
        <div className="space-y-3">
          {exams.map((exam) => (
            <Card key={exam.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{exam.title}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {exam.questionCount} سؤال · المدة {exam.durationMinutes} دقيقة · {scheduleLabel(exam.scheduledAt)}
                </p>
              </div>
              <button
                onClick={() => startExam(exam)}
                disabled={exam.questionCount === 0}
                className="bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-blue-800 disabled:opacity-50"
              >
                بدء الامتحان
              </button>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 'taking' && activeExam) {
    const question = activeExam.questions[qIndex];
    return (
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="font-bold text-slate-900">{activeExam.title}</p>
            <p className="text-xs text-slate-400">
              السؤال {qIndex + 1} من {activeExam.questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-red-50 text-red-700 font-bold px-3 py-1.5 rounded-xl text-sm">
            <Clock size={15} /> {fmt(secondsLeft)}
          </div>
        </div>
        <Card>
          <p className="font-medium text-slate-900 mb-4">{question.text}</p>
          {question.type === 'mc' && (
            <div className="space-y-2">
              {question.options.map((option, index) => (
                <button
                  key={option}
                  onClick={() => setAnswers({ ...answers, [question.id]: index })}
                  className={`w-full text-right border rounded-xl px-4 py-2.5 text-sm transition-colors ${
                    answers[question.id] === index
                      ? 'border-blue-600 bg-blue-50 text-blue-700 font-medium'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
          {question.type === 'tf' && (
            <div className="flex gap-3">
              {[
                ['صح', true],
                ['خطأ', false],
              ].map(([label, value]) => (
                <button
                  key={label}
                  onClick={() => setAnswers({ ...answers, [question.id]: value })}
                  className={`flex-1 border rounded-xl px-4 py-2.5 text-sm ${
                    answers[question.id] === value
                      ? 'border-blue-600 bg-blue-50 text-blue-700 font-medium'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {question.type === 'fill' && (
            <input
              value={answers[question.id] || ''}
              onChange={(event) => setAnswers({ ...answers, [question.id]: event.target.value })}
              placeholder="اكتب إجابتك هنا"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          )}
          {question.type === 'essay' && (
            <textarea
              value={answers[question.id] || ''}
              onChange={(event) => setAnswers({ ...answers, [question.id]: event.target.value })}
              rows={4}
              placeholder="اكتب إجابتك المقالية هنا"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          )}
        </Card>
        <div className="flex items-center justify-between mt-4">
          <button
            disabled={qIndex === 0}
            onClick={() => setQIndex((index) => index - 1)}
            className="flex items-center gap-1 text-sm font-medium text-slate-500 disabled:opacity-30 px-4 py-2"
          >
            <ChevronRight size={16} /> السابق
          </button>
          {qIndex < activeExam.questions.length - 1 ? (
            <button
              onClick={() => setQIndex((index) => index + 1)}
              className="flex items-center gap-1 bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-blue-800"
            >
              التالي <ChevronLeft size={16} />
            </button>
          ) : (
            <button
              onClick={submitExam}
              disabled={busy}
              className="bg-emerald-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-emerald-700 disabled:opacity-60"
            >
              تسليم الامتحان
            </button>
          )}
        </div>
      </div>
    );
  }

  if (stage === 'result' && lastResult) {
    return (
      <div>
        <PageHeader title="نتيجة الامتحان" desc={lastResult.examTitle} />
        <Card className="text-center mb-5">
          <div
            className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-3 ${
              lastResult.passed ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
            }`}
          >
            {lastResult.passed ? <CheckCircle2 size={28} /> : <XCircle size={28} />}
          </div>
          <p className="text-3xl font-bold text-slate-900">{lastResult.percentage}%</p>
          <p className="text-sm text-slate-500 mt-1">
            {lastResult.correct} إجابة صحيحة من {lastResult.total}
          </p>
          <Badge tone={lastResult.passed ? 'green' : 'red'}>{lastResult.passed ? 'ناجح' : 'راسب'}</Badge>
          {lastResult.pending > 0 && (
            <p className="text-xs text-slate-400 mt-3">
              يوجد {lastResult.pending} سؤال مقالي قيد المراجعة من المعلم
            </p>
          )}
        </Card>
        <p className="font-bold text-slate-900 mb-3">إجاباتك</p>
        <div className="space-y-3">
          {activeExam.questions
            .filter((question) => question.type === 'mc' || question.type === 'tf')
            .map((question) => {
              const given = answers[question.id];
              return (
                <Card key={question.id}>
                  <p className="text-sm text-slate-800">{question.text}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    إجابتك:{' '}
                    {question.type === 'mc'
                      ? question.options?.[given] ?? 'لم تُجب'
                      : given === undefined
                        ? 'لم تُجب'
                        : given
                          ? 'صح'
                          : 'خطأ'}
                  </p>
                </Card>
              );
            })}
        </div>
        <button
          onClick={() => {
            setStage('list');
            setActiveExam(null);
            setLastResult(null);
            setPage('exams');
          }}
          className="w-full mt-5 bg-blue-700 text-white font-medium py-2.5 rounded-xl hover:bg-blue-800"
        >
          العودة لقائمة الامتحانات
        </button>
      </div>
    );
  }

  return null;
}
