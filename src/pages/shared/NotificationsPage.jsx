import { Bell } from 'lucide-react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { relativeTime } from '../../lib/format.js';

export default function NotificationsPage({ notifications }) {
  return (
    <div>
      <PageHeader title="مركز الإشعارات" desc={`${notifications.length} إشعار`} />
      {notifications.length === 0 ? (
        <EmptyState icon={Bell} text="لا توجد إشعارات جديدة" />
      ) : (
        <div className="space-y-2">
          {notifications.map((item) => (
            <Card key={item.id} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <Bell size={15} />
              </div>
              <div className="flex-1">
                <p className="text-sm text-slate-800">{item.text}</p>
                <p className="text-xs text-slate-400 mt-0.5">{relativeTime(item.createdAt)}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
