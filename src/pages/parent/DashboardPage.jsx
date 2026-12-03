import { useState } from 'react';
import { BookOpen, DollarSign, Star, TrendingUp } from 'lucide-react';
import Card from '../../components/Card.jsx';
import StatCard from '../../components/StatCard.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import { dueLabel, homeworkStatus } from '../../lib/format.js';

export default function ParentDashboardPage({ children, homework }) {
  const [activeChild, setActiveChild] = useState(children[0]?.id ?? null);
  const child = children.find((item) => item.id === activeChild) ?? children[0];

  if (!child) {
    return (
      <div>
        <PageHeader title="لوحة تحكم ولي الأمر" desc="متابعة أبنائك أكاديميًا وماليًا" />
        <Card>
          <p className="text-sm text-slate-500">لا يوجد أبناء مرتبطون بهذا الحساب.</p>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="لوحة تحكم ولي الأمر" desc="متابعة أبنائك أكاديميًا وماليًا" />
      <div className="flex gap-2 mb-5 flex-wrap">
        {children.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveChild(item.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border ${
              activeChild === item.id
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            {item.name} · {item.classCode}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={TrendingUp} label="نسبة الحضور" value={`${child.attendance}%`} tone="blue" />
        <StatCard icon={Star} label="المعدل العام" value={`${child.average}%`} tone="teal" />
        <StatCard
          icon={DollarSign}
          label="مصروفات مستحقة"
          value={`${child.feesDue} ج.م`}
          tone={child.feesDue > 0 ? 'red' : 'amber'}
        />
        <StatCard icon={BookOpen} label="واجبات هذا الأسبوع" value={homework.length} tone="amber" />
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <p className="font-bold text-slate-900 mb-3">الواجبات</p>
          {homework.map((item) => (
            <div key={item.id} className="flex justify-between items-center py-1.5 text-sm border-b border-slate-50 last:border-0">
              <span className="text-slate-700">{item.subject}</span>
              <Badge tone={homeworkStatus(item.dueOn) === 'due' ? 'amber' : 'blue'}>{dueLabel(item.dueOn)}</Badge>
            </div>
          ))}
        </Card>
        <Card>
          <p className="font-bold text-slate-900 mb-3">الفواتير</p>
          <div className="flex items-center justify-between text-sm py-2">
            <span className="text-slate-700">القسط الثاني - الفصل الدراسي</span>
            <Badge tone={child.feesDue > 0 ? 'red' : 'green'}>{child.feesDue > 0 ? 'غير مسدد' : 'مسدد'}</Badge>
          </div>
          {child.feesDue > 0 && (
            <p className="text-xs text-slate-400 mt-1">المبلغ المستحق: {child.feesDue} جنيه</p>
          )}
        </Card>
      </div>
    </div>
  );
}
