import { CheckCircle2 } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50 flex items-center gap-2">
      <CheckCircle2 size={16} className="text-emerald-400" />
      {toast}
    </div>
  );
}
