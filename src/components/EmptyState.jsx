import { FileText } from 'lucide-react';

export default function EmptyState({ icon: Icon = FileText, text }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-slate-400">
      <Icon size={32} className="mb-3" />
      <p className="text-sm">{text}</p>
    </div>
  );
}
