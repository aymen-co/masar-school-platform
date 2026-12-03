import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';

export default function ReportsPage({ students, classes, report }) {
  const average = (values) =>
    values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
  const days = report?.days ?? [];

  return (
    <div>
      <PageHeader title="التقارير" desc="تقارير الحضور والأداء والمصروفات" />
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <p className="font-bold text-slate-900 mb-4">تقرير الحضور الأسبوعي</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="percentage" fill="#0EA5A0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <p className="font-bold text-slate-900 mb-3">نتائج الفصول</p>
          <div className="space-y-3">
            {classes.map((code) => {
              const avg = average(students.filter((s) => s.classCode === code).map((s) => s.average));
              return (
                <div key={code}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">فصل {code}</span>
                    <span className="font-medium text-slate-800">{avg}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${avg}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
