import { ChevronLeft, GraduationCap } from 'lucide-react';
import { ROLES } from '../config/nav.js';

export default function RoleSelectPage({ onPick }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4" style={{ fontFamily: "'Tajawal', 'Segoe UI', sans-serif" }} dir="rtl">
      <div className="max-w-4xl w-full py-12">
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-blue-700 flex items-center justify-center mx-auto mb-4">
            <GraduationCap size={26} className="text-white" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">عرض تجريبي لمنصة مِسار</h1>
          <p className="text-slate-500">اختر نوع الحساب لتجربة لوحة التحكم الخاصة به</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.key}
                onClick={() => onPick(role.key)}
                className="text-right bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-400 hover:shadow-md transition-all group"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${role.tone} flex items-center justify-center mb-4`}>
                  <Icon size={20} className="text-white" />
                </div>
                <p className="font-bold text-slate-900 mb-1">{role.label}</p>
                <p className="text-xs text-slate-500 mb-3">{role.desc}</p>
                <span className="text-xs font-semibold text-blue-700 flex items-center gap-1">
                  دخول <ChevronLeft size={14} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
