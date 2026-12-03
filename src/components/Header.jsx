import { Bell, Menu, Search, UserCircle2 } from 'lucide-react';
import { ROLE_LABEL } from '../config/nav.js';

export default function Header({ role, userName, setMobileOpen, notifCount, onBell }) {
  return (
    <header className="sticky top-0 bg-white/90 backdrop-blur border-b border-slate-200 z-30 md:mr-64">
      <div className="flex items-center justify-between px-4 md:px-6 py-3">
        <div className="flex items-center gap-3">
          <button className="md:hidden text-slate-500" onClick={() => setMobileOpen(true)}>
            <Menu size={22} />
          </button>
          <div className="hidden sm:flex items-center gap-2 bg-slate-100 rounded-xl px-3 py-2 w-64">
            <Search size={15} className="text-slate-400" />
            <input
              placeholder="بحث..."
              className="bg-transparent text-sm outline-none w-full placeholder:text-slate-400"
            />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={onBell} className="relative text-slate-500 hover:text-slate-700">
            <Bell size={20} />
            {notifCount > 0 && (
              <span className="absolute -top-1 -left-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {notifCount}
              </span>
            )}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700">
              <UserCircle2 size={19} />
            </div>
            <div className="hidden sm:block leading-tight">
              <p className="text-sm font-semibold text-slate-800">{userName}</p>
              <p className="text-[11px] text-slate-400">{ROLE_LABEL[role]}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
