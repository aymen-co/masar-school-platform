import { AlertTriangle } from 'lucide-react';

// Shown when the app could not reach the API and is running on the bundled
// demo data instead.
export default function OfflineBanner() {
  return (
    <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
      <AlertTriangle size={15} className="mt-0.5 shrink-0" />
      <p>وضع العرض: تعذّر الاتصال بالخادم، والبيانات المعروضة محلية ولن تُحفظ أي تعديلات.</p>
    </div>
  );
}
