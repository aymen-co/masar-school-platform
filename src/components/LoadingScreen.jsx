export default function LoadingScreen({ text = 'جارٍ تحميل البيانات...' }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3" dir="rtl">
      <div className="w-9 h-9 rounded-full border-2 border-blue-200 border-t-blue-700 animate-spin" />
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}
