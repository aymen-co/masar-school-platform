import { GraduationCap, LogOut } from 'lucide-react';
import { NAV } from '../config/nav.js';

function SidebarContent({ role, page, setPage, setMobileOpen, onSwitchRole }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-5 py-5 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-blue-700 flex items-center justify-center">
          <GraduationCap size={18} className="text-white" />
        </div>
        <div>
          <p className="font-bold text-slate-900 text-sm leading-tight">مِسار</p>
          <p className="text-[11px] text-slate-400 leading-tight">منصة إدارة المدارس</p>
        </div>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {NAV[role].map((item) => {
          const Icon = item.icon;
          const active = page === item.key;
          return (
            <button
              key={item.key}
              onClick={() => {
                setPage(item.key);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon size={17} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-slate-100">
        <button
          onClick={onSwitchRole}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:bg-slate-100"
        >
          <LogOut size={17} />
          تبديل نوع الحساب
        </button>
      </div>
    </div>
  );
}

export default function Sidebar({ role, page, setPage, mobileOpen, setMobileOpen, onSwitchRole }) {
  const content = (
    <SidebarContent
      role={role}
      page={page}
      setPage={setPage}
      setMobileOpen={setMobileOpen}
      onSwitchRole={onSwitchRole}
    />
  );

  return (
    <>
      <aside className="hidden md:flex md:w-64 md:flex-col bg-white border-l border-slate-200 fixed top-0 bottom-0 right-0">
        {content}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute top-0 bottom-0 right-0 w-72 bg-white">{content}</aside>
        </div>
      )}
    </>
  );
}
