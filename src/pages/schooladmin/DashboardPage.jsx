import { AlertTriangle, GraduationCap, TrendingUp, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../../components/Card.jsx';
import StatCard from '../../components/StatCard.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { DELIVERY_LABEL } from '../../lib/format.js';

export default function SchoolAdminDashboardPage({ students, teachers, classes }) {
  const average = (values) =>
    values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
  const avgAttendance = average(students.map((s) => s.attendance));
  const lateFees = students.filter((s) => s.feesStatus === 'late').length;
  const lateTeachers = teachers.filter((t) => t.deliveryStatus !== 'on_time');
  const classAverages = classes.map((code) => ({
    cls: code,
    avg: average(students.filter((s) => s.classCode === code).map((s) => s.average)),
  }));

  return (
    <div>
      <PageHeader title="لوحة تحكم المدرسة" desc="مدرسة النور الدولية" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Users} label="عدد الطلاب" value={students.length} tone="blue" />
        <StatCard icon={GraduationCap} label="عدد المدرسين" value={teachers.length} tone="teal" />
        <StatCard icon={TrendingUp} label="نسبة الحضور" value={`${avgAttendance}%`} tone="amber" />
        <StatCard icon={AlertTriangle} label="أقساط متأخرة" value={lateFees} tone="red" />
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2" padded={false}>
          <div className="p-5 pb-0 flex items-center justify-between">
            <p className="font-bold text-slate-900">أداء الفصول - متوسط الدرجات</p>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={classAverages}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
              <XAxis dataKey="cls" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="avg" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <p className="font-bold text-slate-900 mb-3">مدرسون متأخرون في التسليم</p>
          {lateTeachers.length === 0 ? (
            <EmptyState text="لا يوجد تأخير حاليًا" />
          ) : (
            <div className="space-y-2">
              {lateTeachers.map((teacher) => (
                <div key={teacher.id} className="flex items-center justify-between text-sm py-2 border-b border-slate-50 last:border-0">
                  <span className="text-slate-700">{teacher.name}</span>
                  <Badge tone="amber">{DELIVERY_LABEL[teacher.deliveryStatus]}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
