import { useState } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { ROLES } from '../config/nav.js';

export default function LoginPage({ roleKey, onBack, onSignIn }) {
  const role = ROLES.find((r) => r.key === roleKey) ?? ROLES[0];
  const Icon = role.icon;
  const [email, setEmail] = useState(role.email);
  const [password, setPassword] = useState('masar1234');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onSignIn(roleKey, email.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4" style={{ fontFamily: "'Tajawal', 'Segoe UI', sans-serif" }} dir="rtl">
      <div className="w-full max-w-md py-12">
        <div className="text-center mb-8">
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${role.tone} flex items-center justify-center mx-auto mb-4`}>
            <Icon size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">الدخول كـ{role.label}</h1>
          <p className="text-sm text-slate-500 mt-1">{role.desc}</p>
        </div>

        <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
          <label className="block">
            <span className="text-xs font-medium text-slate-500">البريد الإلكتروني</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              dir="ltr"
              required
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-500">كلمة المرور</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              dir="ltr"
              required
            />
          </label>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-blue-700 text-white font-medium py-2.5 rounded-xl hover:bg-blue-800 disabled:opacity-60 mt-2"
          >
            {busy ? 'جارٍ الدخول...' : 'دخول'}
          </button>

          <p className="text-[11px] text-slate-400 text-center pt-1">
            حساب تجريبي: {role.email} / masar1234
          </p>
        </form>

        <button onClick={onBack} className="mt-5 mx-auto flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ArrowRight size={15} /> اختيار نوع حساب آخر
        </button>
      </div>
    </div>
  );
}
