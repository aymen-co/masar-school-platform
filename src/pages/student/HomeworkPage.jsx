import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { dueLabel } from '../../lib/format.js';

export default function StudentHomeworkPage({ homework, notify }) {
  return (
    <div>
      <PageHeader title="الواجبات" desc="واجباتك الحالية" />
      <div className="space-y-3">
        {homework.map((item) => (
          <Card key={item.id} className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-900">{item.title}</p>
              <p className="text-xs text-slate-400 mt-1">
                {item.subject} · موعد التسليم: {dueLabel(item.dueOn)}
              </p>
            </div>
            <button
              onClick={() => notify('تفاصيل الواجب تُسلَّم من المعلم في هذا الإصدار.')}
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              عرض الواجب
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}
