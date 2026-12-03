import { AlertTriangle, DollarSign, School, Users } from 'lucide-react';
import { BarChart, Bar, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../../components/Card.jsx';
import StatCard from '../../components/StatCard.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import { COMPLAINT_LABEL } from '../../lib/format.js';

const PLAN_COLORS = ['#93C5FD', '#1D4ED8'];

export default function SuperAdminDashboardPage({ overview }) {
  const revenue = overview.revenueTrend;
  const last = revenue.length ? revenue[revenue.length - 1].amount : 0;
  const change = overview.revenueChangePct;
  const pieData = overview.planMix.map((entry) => ({
    name: entry.plan === 'pro' ? 'احترافية' : 'أساسية',
    value: entry.count,
  }));

  return (
    <div>
      <PageHeader title="نظرة عامة على المنصة" desc="أداء جميع المدارس المشتركة" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={School} label="عدد المدارس" value={overview.schools} tone="blue" />
        <StatCard icon={Users} label="إجمالي الطلاب" value={overview.students.toLocaleString('ar')} tone="teal" />
        <StatCard
          icon={DollarSign}
          label="إجمالي الإيرادات (ألف)"
          value={String(last)}
          sub={change === null ? undefined : `${change > 0 ? '+' : ''}${change}% عن الشهر الماضي`}
          tone="amber"
        />
        <StatCard icon={AlertTriangle} label="اشتراكات تنتهي قريبًا" value={overview.expiringSoon} tone="red" />
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <p className="font-bold text-slate-900 mb-4">الإيرادات الشهرية (بالألف جنيه)</p>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={revenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="amount" stroke="#1D4ED8" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <p className="font-bold text-slate-900 mb-4">توزيع الباقات</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75}>
                {pieData.map((entry, index) => (
                  <Cell key={entry.name} fill={PLAN_COLORS[index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-200" />أساسية</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-700" />احترافية</span>
          </div>
        </Card>
      </div>
      <Card className="mt-4">
        <p className="font-bold text-slate-900 mb-3">آخر الشكاوى ({overview.activeSubscriptions} اشتراك نشط)</p>
        <div className="space-y-2">
          {overview.complaints.map((complaint) => (
            <div key={complaint.id} className="flex items-center justify-between text-sm py-2 border-b border-slate-50 last:border-0">
              <div>
                <p className="text-slate-800">{complaint.subject}</p>
                <p className="text-xs text-slate-400">{complaint.school}</p>
              </div>
              <Badge tone={complaint.status === 'resolved' ? 'green' : 'amber'}>
                {COMPLAINT_LABEL[complaint.status]}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
