const TONES = {
  slate: 'bg-slate-100 text-slate-600',
  green: 'bg-emerald-50 text-emerald-700',
  red: 'bg-red-50 text-red-700',
  amber: 'bg-amber-50 text-amber-700',
  blue: 'bg-blue-50 text-blue-700',
};

export default function Badge({ children, tone = 'slate' }) {
  return <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${TONES[tone]}`}>{children}</span>;
}
