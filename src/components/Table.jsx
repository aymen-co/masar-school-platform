export function Th({ children }) {
  return <th className="text-right text-xs font-semibold text-slate-500 py-3 px-4">{children}</th>;
}

export function Td({ children, className = '' }) {
  return <td className={`text-sm text-slate-700 py-3 px-4 ${className}`}>{children}</td>;
}
