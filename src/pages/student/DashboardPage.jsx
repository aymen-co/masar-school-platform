import { BookOpen, Calendar, ClipboardList } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { dueLabel, homeworkStatus, scheduleLabel } from '../../lib/format.js';

export default function StudentDashboardPage({ student, homework, exams, results, challenge, timetable }) {
  const sorted = [...challenge].sort((a, b) => b.points - a.points);
  const myIndex = sorted.findIndex((entry) => entry.classCode === student.classCode);
  const myClass = sorted[myIndex];

  return (
    <div>
      <div className="bg-gradient-to-l from-blue-700 to-blue-600 rounded-2xl p-6 text-white mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="text-xl font-bold">صباح الخير يا {student.name.split(' ')[0]} 👋</p>
          <p className="text-blue-100 text-sm mt-1">
            عندك {timetable.length} حصة اليوم و{homework.length} واجب في قائمتك
          </p>
        </div>
        <div className="flex gap-6 text-center">
          <div>
            <p className="text-2xl font-bold">#{myIndex >= 0 ? myIndex + 1 : '-'}</p>
            <p className="text-xs text-blue-100">ترتيب فصلك</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{myClass ? myClass.points : '-'}</p>
            <p className="text-xs text-blue-100">نقاط التحدي</p>
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <p className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Calendar size={16} className="text-blue-600" /> جدول اليوم
          </p>
          <div className="space-y-2 text-sm">
            {timetable.length === 0 ? (
              <EmptyState text="لا توجد حصص اليوم" />
            ) : (
              timetable.map((lesson) => (
                <div key={lesson.id} className="flex justify-between py-1.5 border-b border-slate-50 last:border-0">
                  <span className="text-slate-400">{lesson.startsAt}</span>
                  <span className="text-slate-700">{lesson.subject}</span>
                </div>
              ))
            )}
          </div>
        </Card>
        <Card>
          <p className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <BookOpen size={16} className="text-blue-600" /> الواجبات
          </p>
          {homework.length === 0 ? (
            <EmptyState text="لا توجد واجبات" />
          ) : (
            homework.map((item) => (
              <div key={item.id} className="flex justify-between items-center py-1.5 text-sm border-b border-slate-50 last:border-0">
                <span className="text-slate-700">{item.subject}</span>
                <Badge tone={homeworkStatus(item.dueOn) === 'due' ? 'amber' : 'blue'}>{dueLabel(item.dueOn)}</Badge>
              </div>
            ))
          )}
        </Card>
        <Card>
          <p className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <ClipboardList size={16} className="text-blue-600" /> الامتحانات القادمة
          </p>
          {exams.length === 0 ? (
            <EmptyState text="لا توجد امتحانات" />
          ) : (
            exams.map((exam) => (
              <div key={exam.id} className="flex justify-between items-center py-1.5 text-sm border-b border-slate-50 last:border-0">
                <span className="text-slate-700">{exam.subject}</span>
                <span className="text-slate-400 text-xs">{scheduleLabel(exam.scheduledAt)}</span>
              </div>
            ))
          )}
        </Card>
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <Card>
          <p className="font-bold text-slate-900 mb-3">آخر النتائج</p>
          {results.length === 0 ? (
            <EmptyState text="لا توجد نتائج بعد" />
          ) : (
            results.slice(0, 3).map((result) => (
              <div key={result.id} className="flex justify-between items-center py-1.5 text-sm border-b border-slate-50 last:border-0">
                <span className="text-slate-700">{result.examTitle}</span>
                <Badge tone={result.passed ? 'green' : 'red'}>{result.percentage}%</Badge>
              </div>
            ))
          )}
        </Card>
        <Card>
          <p className="font-bold text-slate-900 mb-3">نسبة الحضور</p>
          <div className="flex items-center gap-4">
            <div className="text-3xl font-bold text-blue-700">{student.attendance}%</div>
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${student.attendance}%` }} />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
