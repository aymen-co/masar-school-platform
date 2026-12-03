import { useState } from 'react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';

const MEDALS = ['🥇', '🥈', '🥉'];

const AREAS = [
  ['الامتحانات', 'exam'],
  ['الواجبات', 'homework'],
  ['الحضور', 'attendance'],
  ['السداد', 'fees'],
  ['النظافة', 'cleanliness'],
  ['السلوك', 'behavior'],
];

export default function ChallengePage({ classes, actions, notify, teacherView }) {
  const [selected, setSelected] = useState(classes[0]?.classCode ?? '');
  const [cleanliness, setCleanliness] = useState(4);
  const [behavior, setBehavior] = useState(4);
  const [busy, setBusy] = useState(false);
  const sorted = [...classes].sort((a, b) => b.points - a.points);

  const save = async () => {
    setBusy(true);
    try {
      await actions.evaluateClass(selected, { cleanliness, behavior });
      notify('تم حفظ التقييم بنجاح ✅');
    } catch {
      notify('تعذّر حفظ التقييم.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="التحدي الأسبوعي بين الفصول"
        desc="النقاط تُحسب من الأداء، الواجبات، الحضور، السداد، النظافة والسلوك"
      />
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {sorted.map((entry, index) => (
          <Card key={entry.classCode} className="text-center">
            <p className="text-3xl mb-1">{MEDALS[index] || '🏅'}</p>
            <p className="font-bold text-slate-900">فصل {entry.classCode}</p>
            <p className="text-2xl font-bold text-blue-700 mt-1">{entry.points}</p>
            <p className="text-xs text-slate-400">نقطة</p>
          </Card>
        ))}
      </div>
      <Card className="mb-6">
        <p className="font-bold text-slate-900 mb-4">تفاصيل النقاط</p>
        <div className="space-y-4">
          {sorted.map((entry) => (
            <div key={entry.classCode}>
              <p className="text-sm font-medium text-slate-700 mb-2">فصل {entry.classCode}</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs">
                {AREAS.map(([label, key]) => (
                  <div key={key} className="bg-slate-50 rounded-lg p-2 text-center">
                    <p className="text-slate-400">{label}</p>
                    <p className="font-bold text-slate-800">{entry.scores[key]}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
      {teacherView && (
        <Card>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <p className="font-bold text-slate-900">تقييم الفصل هذا الأسبوع</p>
            <select
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
            >
              {classes.map((entry) => (
                <option key={entry.classCode} value={entry.classCode}>
                  فصل {entry.classCode}
                </option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-slate-600 mb-2">النظافة: {cleanliness}/5</p>
              <input
                type="range"
                min="1"
                max="5"
                value={cleanliness}
                onChange={(event) => setCleanliness(Number(event.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-2">السلوك: {behavior}/5</p>
              <input
                type="range"
                min="1"
                max="5"
                value={behavior}
                onChange={(event) => setBehavior(Number(event.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
          </div>
          <button
            onClick={save}
            disabled={busy}
            className="mt-5 bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-blue-800 disabled:opacity-60"
          >
            حفظ التقييم
          </button>
        </Card>
      )}
    </div>
  );
}
