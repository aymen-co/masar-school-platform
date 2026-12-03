import { AlertTriangle, BookOpen, Calendar, ClipboardList } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../../components/Card.jsx';
import StatCard from '../../components/StatCard.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import EmptyState from '../../components/EmptyState.jsx';

export default function TeacherDashboardPage({ students, classes, homework, exams, timetable }) {
  const average = (values) =>
    values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
  const struggling = students.filter((s) => s.average < 70).length;
  const classAverages = classes.map((code) => ({
    cls: code,
    avg: average(students.filter((s) => s.classCode === code).map((s) => s.average)),
  }));

  return (
    <div>
      <PageHeader title="لوحة تحكم المعلم" desc="أ. منى سعيد - رياضيات" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Calendar} label="حصصي اليوم" value={timetable.length} tone="blue" />
        <StatCard icon={BookOpen} label="الواجبات المفتوحة" value={homework.length} tone="teal" />
        <StatCard icon={ClipboardList} label="الامتحانات القادمة" value={exams.length} tone="amber" />
        <StatCard icon={AlertTriangle} label="طلاب متعثرون" value={struggling} tone="red" />
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <p className="font-bold text-slate-900 mb-3">حصص اليوم</p>
          {timetable.length === 0 ? (
            <EmptyState text="لا توجد حصص مجدولة" />
          ) : (
            <div className="space-y-2">
              {timetable.map((lesson) => (
                <div key={lesson.id} className="flex items-center justify-between text-sm py-2 border-b border-slate-50 last:border-0">
                  <span className="text-slate-400 w-14">{lesson.startsAt}</span>
                  <span className="flex-1 text-slate-700">
                    {lesson.subject} - فصل {lesson.classCode}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card>
          <p className="font-bold text-slate-900 mb-3">متوسط درجات الفصل</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={classAverages}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
              <XAxis dataKey="cls" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="avg" fill="#0EA5A0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
