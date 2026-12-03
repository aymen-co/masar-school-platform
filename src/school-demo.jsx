import React, { useState, useEffect, useRef } from 'react';
window.React = React; 
import {
  LayoutDashboard, School, Users, GraduationCap, BookOpen, ClipboardList,
  Calendar, DollarSign, Bell, MessageCircle, Trophy, Bot, LogOut, ChevronLeft,
  ChevronRight, Check, X, Clock, Star, TrendingUp, FileText, PlusCircle,
  Search, Menu, UserCircle2, AlertTriangle, CheckCircle2, XCircle, Send,
  BarChart3, FileBarChart, Wallet, ClipboardCheck, Sparkles, ArrowRight,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from "recharts";

/* ============================== DESIGN TOKENS ==============================
Color: base #F7F8FB (bg), #FFFFFF (surface), #0F2E5C (ink navy), #1D4ED8 (primary blue),
       #0EA5A0 (teal accent - gamification), #F59E0B (amber - warnings/points), #DC2626 (danger)
Type: Tajawal (Arabic-first, geometric, professional) for everything.
Layout: fixed right sidebar (RTL), sticky header, content on light gray canvas, white cards.
============================================================================ */

const FONT = "'Tajawal', 'Segoe UI', sans-serif";

/* ------------------------------- MOCK DATA ------------------------------- */

const initialData = {
  schools: [
    { id: 1, name: "مدرسة النور الدولية", students: 640, plan: "الباقة الاحترافية", status: "active", expiry: "2026-08-01" },
    { id: 2, name: "أكاديمية المستقبل", students: 310, plan: "الباقة الأساسية", status: "active", expiry: "2026-01-15" },
    { id: 3, name: "مدارس الرواد", students: 890, plan: "الباقة الاحترافية", status: "active", expiry: "2027-02-20" },
    { id: 4, name: "مدرسة الأمل الأهلية", students: 150, plan: "الباقة الأساسية", status: "inactive", expiry: "2025-11-01" },
  ],
  revenueTrend: [
    { m: "أبريل", v: 82 }, { m: "مايو", v: 91 }, { m: "يونيو", v: 88 },
    { m: "يوليو", v: 104 }, { m: "أغسطس", v: 121 }, { m: "سبتمبر", v: 134 },
  ],
  complaints: [
    { id: 1, school: "مدرسة الأمل الأهلية", subject: "تأخر في الدعم الفني", status: "مفتوحة" },
    { id: 2, school: "أكاديمية المستقبل", subject: "استفسار عن الفوترة", status: "تم الحل" },
  ],
  students: [
    { id: 1, name: "أحمد محمد", cls: "3A", attendance: 94, avg: 87, fees: "مسدد" },
    { id: 2, name: "سارة علي", cls: "3A", attendance: 88, avg: 92, fees: "متأخر" },
    { id: 3, name: "يوسف حسن", cls: "2B", attendance: 76, avg: 65, fees: "مسدد" },
    { id: 4, name: "مريم خالد", cls: "1A", attendance: 99, avg: 95, fees: "مسدد" },
    { id: 5, name: "علي إبراهيم", cls: "2B", attendance: 81, avg: 71, fees: "متأخر" },
  ],
  teachers: [
    { id: 1, name: "أ. منى سعيد", subject: "رياضيات", status: "متأخر في التسليم" },
    { id: 2, name: "أ. كريم عادل", subject: "علوم", status: "منتظم" },
    { id: 3, name: "أ. هبة فتحي", subject: "لغة عربية", status: "منتظم" },
  ],
  classes: ["1A", "2B", "3A"],
  homework: [
    { id: 1, subject: "رياضيات", title: "تمارين المعادلات - الوحدة 4", cls: "3A", due: "اليوم", status: "مستحق" },
    { id: 2, subject: "علوم", title: "تقرير عن الدورة الدموية", cls: "3A", due: "غدًا", status: "قادم" },
  ],
  exams: [
    {
      id: 1, title: "امتحان العلوم - الفصل الثالث", subject: "علوم", cls: "3A",
      duration: 10, date: "غدًا 10:00", attempts: 1,
      questions: [
        { id: "q1", type: "mc", text: "ما هو عضو الجسم المسؤول عن ضخ الدم؟", options: ["الرئة", "القلب", "الكبد", "المعدة"], correct: 1 },
        { id: "q2", type: "tf", text: "الشرايين تحمل الدم من القلب إلى الجسم.", correct: true },
        { id: "q3", type: "mc", text: "كم عدد حجرات القلب؟", options: ["اثنان", "ثلاثة", "أربعة", "خمسة"], correct: 2 },
        { id: "q4", type: "fill", text: "اسم العالم مكتشف الدورة الدموية هو ______." },
        { id: "q5", type: "essay", text: "اشرح بإيجاز وظيفة الرئتين في الجهاز التنفسي." },
      ],
    },
  ],
  results: [],
  attendance: {
    "3A": [
      { id: 1, name: "أحمد محمد", status: "حاضر" },
      { id: 2, name: "سارة علي", status: "حاضر" },
      { id: 3, name: "محمد طارق", status: "غائب" },
      { id: 4, name: "ندى وليد", status: "متأخر" },
    ],
  },
  notifications: [
    { id: 1, text: "تم تسجيل غياب أحمد اليوم.", time: "منذ ساعة", role: "parent" },
    { id: 2, text: "تم إضافة واجب جديد في الرياضيات.", time: "منذ 3 ساعات", role: "student" },
    { id: 3, text: "ظهرت نتيجة امتحان العلوم.", time: "أمس", role: "student" },
    { id: 4, text: "تم إصدار فاتورة جديدة.", time: "أمس", role: "parent" },
    { id: 5, text: "مدرسة جديدة انضمت إلى المنصة: مدارس الرواد.", time: "قبل يومين", role: "superadmin" },
    { id: 6, text: "أ. منى سعيد متأخرة في تسليم درجات الرياضيات.", time: "قبل يومين", role: "schooladmin" },
  ],
  challenge: [
    { cls: "1A", points: 920, exam: 96, homework: 92, attendance: 95, fees: 90, cleanliness: 88, behavior: 94 },
    { cls: "2B", points: 870, exam: 88, homework: 85, attendance: 90, fees: 82, cleanliness: 90, behavior: 88 },
    { cls: "3A", points: 810, exam: 80, homework: 78, attendance: 88, fees: 75, cleanliness: 85, behavior: 82 },
  ],
  parentChildren: [
    { id: 1, name: "أحمد محمد", cls: "3A", attendance: 94, avg: 87, fees: 1500 },
    { id: 2, name: "لينا محمد", cls: "1A", attendance: 98, avg: 91, fees: 0 },
  ],
  aiChat: [
    { sender: "ai", text: "أهلاً أحمد 👋" },
    { sender: "ai", text: "عندك واجب رياضيات مستحق اليوم." },
  ],
  schoolChat: [
    { sender: "school", text: "مرحبًا، نود تذكيركم بموعد اجتماع أولياء الأمور الخميس القادم." },
  ],
};

/* ------------------------------ NAV CONFIG ------------------------------- */

const NAV = {
  superadmin: [
    { key: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { key: "schools", label: "المدارس", icon: School },
    { key: "notifications", label: "الإشعارات", icon: Bell },
  ],
  schooladmin: [
    { key: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { key: "students", label: "الطلاب", icon: Users },
    { key: "teachers", label: "المدرسون", icon: GraduationCap },
    { key: "reports", label: "التقارير", icon: FileBarChart },
    { key: "fees", label: "المصروفات", icon: Wallet },
    { key: "notifications", label: "الإشعارات", icon: Bell },
  ],
  teacher: [
    { key: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { key: "homework", label: "الواجبات", icon: BookOpen },
    { key: "exams", label: "الامتحانات", icon: ClipboardList },
    { key: "attendance", label: "الحضور", icon: ClipboardCheck },
    { key: "challenge", label: "التحدي الأسبوعي", icon: Trophy },
  ],
  student: [
    { key: "dashboard", label: "الرئيسية", icon: LayoutDashboard },
    { key: "homework", label: "الواجبات", icon: BookOpen },
    { key: "exams", label: "الامتحانات", icon: ClipboardList },
    { key: "aicoach", label: "المدرّب الذكي", icon: Bot },
    { key: "challenge", label: "التحدي الأسبوعي", icon: Trophy },
  ],
  parent: [
    { key: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { key: "notifications", label: "الإشعارات", icon: Bell },
    { key: "chat", label: "التواصل مع المدرسة", icon: MessageCircle },
  ],
};

const ROLE_LABEL = {
  superadmin: "مدير المنصة",
  schooladmin: "مدير المدرسة",
  teacher: "المعلم",
  student: "الطالب",
  parent: "ولي الأمر",
};

const ROLE_PERSON = {
  superadmin: "عمر الجندي",
  schooladmin: "أ. ريهام مصطفى",
  teacher: "أ. منى سعيد",
  student: "أحمد محمد",
  parent: "محمد أحمد (ولي أمر)",
};

/* ------------------------------ UI PRIMITIVES ----------------------------- */

function Card({ children, className = "", padded = true }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${padded ? "p-5" : ""} ${className}`}>
      {children}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    teal: "bg-teal-50 text-teal-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
  };
  return (
    <Card className="flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500 mb-1">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tones[tone]}`}>
        <Icon size={20} />
      </div>
    </Card>
  );
}

function Badge({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-600",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-red-50 text-red-700",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
  };
  return <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${tones[tone]}`}>{children}</span>;
}

function PageHeader({ title, desc, action }) {
  return (
    <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        {desc && <p className="text-sm text-slate-500 mt-1">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className={`bg-white rounded-2xl shadow-xl w-full ${wide ? "max-w-2xl" : "max-w-md"} max-h-[85vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon = FileText, text }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-slate-400">
      <Icon size={32} className="mb-3" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50 flex items-center gap-2">
      <CheckCircle2 size={16} className="text-emerald-400" />
      {toast}
    </div>
  );
}

function Th({ children }) {
  return <th className="text-right text-xs font-semibold text-slate-500 py-3 px-4">{children}</th>;
}
function Td({ children, className = "" }) {
  return <td className={`text-sm text-slate-700 py-3 px-4 ${className}`}>{children}</td>;
}

/* --------------------------------- LAYOUT --------------------------------- */

function Sidebar({ role, page, setPage, mobileOpen, setMobileOpen, onSwitchRole }) {
  const items = NAV[role];
  const content = (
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
        {items.map((it) => {
          const Icon = it.icon;
          const active = page === it.key;
          return (
            <button
              key={it.key}
              onClick={() => { setPage(it.key); setMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={17} />
              {it.label}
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

function Header({ role, setMobileOpen, notifCount, onBell }) {
  return (
    <header className="sticky top-0 bg-white/90 backdrop-blur border-b border-slate-200 z-30 md:mr-64">
      <div className="flex items-center justify-between px-4 md:px-6 py-3">
        <div className="flex items-center gap-3">
          <button className="md:hidden text-slate-500" onClick={() => setMobileOpen(true)}>
            <Menu size={22} />
          </button>
          <div className="hidden sm:flex items-center gap-2 bg-slate-100 rounded-xl px-3 py-2 w-64">
            <Search size={15} className="text-slate-400" />
            <input placeholder="بحث..." className="bg-transparent text-sm outline-none w-full placeholder:text-slate-400" />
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
              <p className="text-sm font-semibold text-slate-800">{ROLE_PERSON[role]}</p>
              <p className="text-[11px] text-slate-400">{ROLE_LABEL[role]}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

/* -------------------------------- ROLE PICK -------------------------------- */

function RoleSelect({ onPick }) {
  const roles = [
    { key: "superadmin", label: "مدير المنصة", desc: "إدارة المدارس والاشتراكات", icon: School, tone: "from-blue-600 to-blue-800" },
    { key: "schooladmin", label: "مدير المدرسة", desc: "إدارة الطلاب والمعلمين والمصروفات", icon: LayoutDashboard, tone: "from-indigo-600 to-indigo-800" },
    { key: "teacher", label: "المعلم", desc: "الواجبات والامتحانات والحضور", icon: GraduationCap, tone: "from-teal-600 to-teal-800" },
    { key: "student", label: "الطالب", desc: "جدولي وواجباتي وتقدمي", icon: BookOpen, tone: "from-amber-500 to-amber-700" },
    { key: "parent", label: "ولي الأمر", desc: "متابعة أبنائي أكاديميًا وماليًا", icon: Users, tone: "from-rose-500 to-rose-700" },
  ];
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4" style={{ fontFamily: FONT }} dir="rtl">
      <div className="max-w-4xl w-full py-12">
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-blue-700 flex items-center justify-center mx-auto mb-4">
            <GraduationCap size={26} className="text-white" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">عرض تجريبي لمنصة مِسار</h1>
          <p className="text-slate-500">اختر نوع الحساب لتجربة لوحة التحكم الخاصة به</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((r) => {
            const Icon = r.icon;
            return (
              <button
                key={r.key}
                onClick={() => onPick(r.key)}
                className="text-right bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-400 hover:shadow-md transition-all group"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${r.tone} flex items-center justify-center mb-4`}>
                  <Icon size={20} className="text-white" />
                </div>
                <p className="font-bold text-slate-900 mb-1">{r.label}</p>
                <p className="text-xs text-slate-500 mb-3">{r.desc}</p>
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

/* ------------------------------ SUPER ADMIN -------------------------------- */

function SuperAdminPages({ page, data, setData }) {
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: "", students: "", plan: "الباقة الأساسية" });

  const totalStudents = data.schools.reduce((s, x) => s + x.students, 0);
  const activeSubs = data.schools.filter((s) => s.status === "active").length;
  const expiringSoon = data.schools.filter((s) => new Date(s.expiry) < new Date("2026-11-01")).length;

  const pieData = [
    { name: "أساسية", value: data.schools.filter((s) => s.plan.includes("أساسية")).length },
    { name: "احترافية", value: data.schools.filter((s) => s.plan.includes("احترافية")).length },
  ];
  const COLORS = ["#93C5FD", "#1D4ED8"];

  if (page === "dashboard") {
    return (
      <div>
        <PageHeader title="نظرة عامة على المنصة" desc="أداء جميع المدارس المشتركة" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={School} label="عدد المدارس" value={data.schools.length} tone="blue" />
          <StatCard icon={Users} label="إجمالي الطلاب" value={totalStudents.toLocaleString("ar")} tone="teal" />
          <StatCard icon={DollarSign} label="إجمالي الإيرادات (ألف)" value="134" sub="+10.7% عن الشهر الماضي" tone="amber" />
          <StatCard icon={AlertTriangle} label="اشتراكات تنتهي قريبًا" value={expiringSoon} tone="red" />
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2">
            <p className="font-bold text-slate-900 mb-4">الإيرادات الشهرية (بالألف جنيه)</p>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={data.revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="m" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="v" stroke="#1D4ED8" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <p className="font-bold text-slate-900 mb-4">توزيع الباقات</p>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2 text-xs text-slate-500">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-200" />أساسية</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-700" />احترافية</span>
            </div>
          </Card>
        </div>
        <Card className="mt-4">
          <p className="font-bold text-slate-900 mb-3">آخر الشكاوى ({activeSubs} اشتراك نشط)</p>
          <div className="space-y-2">
            {data.complaints.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm py-2 border-b border-slate-50 last:border-0">
                <div>
                  <p className="text-slate-800">{c.subject}</p>
                  <p className="text-xs text-slate-400">{c.school}</p>
                </div>
                <Badge tone={c.status === "تم الحل" ? "green" : "amber"}>{c.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (page === "schools") {
    return (
      <div>
        <PageHeader
          title="المدارس"
          desc={`${data.schools.length} مدرسة مشتركة`}
          action={
            <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-blue-800">
              <PlusCircle size={16} /> إضافة مدرسة
            </button>
          }
        />
        <Card padded={false}>
          <table className="w-full">
            <thead className="border-b border-slate-100">
              <tr>
                <Th>اسم المدرسة</Th><Th>عدد الطلاب</Th><Th>الباقة</Th><Th>الحالة</Th><Th>تاريخ الانتهاء</Th>
              </tr>
            </thead>
            <tbody>
              {data.schools.map((s) => (
                <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <Td className="font-medium text-slate-900">{s.name}</Td>
                  <Td>{s.students}</Td>
                  <Td>{s.plan}</Td>
                  <Td><Badge tone={s.status === "active" ? "green" : "red"}>{s.status === "active" ? "نشطة" : "غير نشطة"}</Badge></Td>
                  <Td className="text-slate-400">{s.expiry}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Modal open={addOpen} onClose={() => setAddOpen(false)} title="إضافة مدرسة جديدة">
          <div className="space-y-3">
            <input placeholder="اسم المدرسة" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
            <input placeholder="عدد الطلاب المتوقع" value={form.students} onChange={(e) => setForm({ ...form, students: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
            <select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500">
              <option>الباقة الأساسية</option>
              <option>الباقة الاحترافية</option>
            </select>
            <button
              onClick={() => {
                if (!form.name) return;
                setData((d) => ({
                  ...d,
                  schools: [...d.schools, { id: Date.now(), name: form.name, students: Number(form.students) || 0, plan: form.plan, status: "active", expiry: "2027-01-01" }],
                }));
                setForm({ name: "", students: "", plan: "الباقة الأساسية" });
                setAddOpen(false);
              }}
              className="w-full bg-blue-700 text-white font-medium py-2.5 rounded-xl hover:bg-blue-800 mt-2"
            >
              حفظ المدرسة
            </button>
          </div>
        </Modal>
      </div>
    );
  }

  if (page === "notifications") return <NotificationsPage data={data} role="superadmin" />;
  return null;
}

/* ------------------------------ SCHOOL ADMIN -------------------------------- */

function SchoolAdminPages({ page, data, setData, notify }) {
  const avgAttendance = Math.round(data.students.reduce((s, x) => s + x.attendance, 0) / data.students.length);
  const lateFees = data.students.filter((s) => s.fees === "متأخر").length;
  const lateTeachers = data.teachers.filter((t) => t.status !== "منتظم");

  if (page === "dashboard") {
    return (
      <div>
        <PageHeader title="لوحة تحكم المدرسة" desc="مدرسة النور الدولية" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={Users} label="عدد الطلاب" value={data.students.length} tone="blue" />
          <StatCard icon={GraduationCap} label="عدد المدرسين" value={data.teachers.length} tone="teal" />
          <StatCard icon={TrendingUp} label="نسبة الحضور" value={`${avgAttendance}%`} tone="amber" />
          <StatCard icon={AlertTriangle} label="أقساط متأخرة" value={lateFees} tone="red" />
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2" padded={false}>
            <div className="p-5 pb-0 flex items-center justify-between">
              <p className="font-bold text-slate-900">أداء الفصول - متوسط الدرجات</p>
            </div>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={data.classes.map((c) => ({
                cls: c, avg: Math.round(data.students.filter((s) => s.cls === c).reduce((a, b) => a + b.avg, 0) / (data.students.filter((s) => s.cls === c).length || 1)),
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="cls" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="avg" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <p className="font-bold text-slate-900 mb-3">مدرسون متأخرون في التسليم</p>
            {lateTeachers.length === 0 ? <EmptyState text="لا يوجد تأخير حاليًا" /> : (
              <div className="space-y-2">
                {lateTeachers.map((t) => (
                  <div key={t.id} className="flex items-center justify-between text-sm py-2 border-b border-slate-50 last:border-0">
                    <span className="text-slate-700">{t.name}</span>
                    <Badge tone="amber">{t.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  if (page === "students") {
    return (
      <div>
        <PageHeader
          title="الطلاب"
          desc={`${data.students.length} طالب مسجل`}
          action={
            <button
              onClick={() => notify("تم استيراد الطلاب من ملف Excel بنجاح ✅")}
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-slate-50"
            >
              <FileText size={16} /> استيراد الطلاب من Excel
            </button>
          }
        />
        <Card padded={false}>
          <table className="w-full">
            <thead className="border-b border-slate-100">
              <tr><Th>الاسم</Th><Th>الفصل</Th><Th>الحضور</Th><Th>المعدل</Th><Th>المصروفات</Th></tr>
            </thead>
            <tbody>
              {data.students.map((s) => (
                <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <Td className="font-medium text-slate-900">{s.name}</Td>
                  <Td>{s.cls}</Td>
                  <Td>{s.attendance}%</Td>
                  <Td>{s.avg}%</Td>
                  <Td><Badge tone={s.fees === "مسدد" ? "green" : "red"}>{s.fees}</Badge></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    );
  }

  if (page === "teachers") {
    return (
      <div>
        <PageHeader title="المدرسون" desc={`${data.teachers.length} معلم`} />
        <Card padded={false}>
          <table className="w-full">
            <thead className="border-b border-slate-100">
              <tr><Th>الاسم</Th><Th>المادة</Th><Th>الحالة</Th></tr>
            </thead>
            <tbody>
              {data.teachers.map((t) => (
                <tr key={t.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <Td className="font-medium text-slate-900">{t.name}</Td>
                  <Td>{t.subject}</Td>
                  <Td><Badge tone={t.status === "منتظم" ? "green" : "amber"}>{t.status}</Badge></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    );
  }

  if (page === "reports") {
    return (
      <div>
        <PageHeader title="التقارير" desc="تقارير الحضور والأداء والمصروفات" />
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <p className="font-bold text-slate-900 mb-4">تقرير الحضور الأسبوعي</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[{ d: "أحد", v: 92 }, { d: "اثنين", v: 89 }, { d: "ثلاثاء", v: 94 }, { d: "أربعاء", v: 90 }, { d: "خميس", v: 96 }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="d" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[80, 100]} />
                <Tooltip />
                <Bar dataKey="v" fill="#0EA5A0" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <p className="font-bold text-slate-900 mb-3">نتائج الفصول</p>
            <div className="space-y-3">
              {data.classes.map((c) => {
                const avg = Math.round(data.students.filter((s) => s.cls === c).reduce((a, b) => a + b.avg, 0) / (data.students.filter((s) => s.cls === c).length || 1));
                return (
                  <div key={c}>
                    <div className="flex justify-between text-sm mb-1"><span className="text-slate-600">فصل {c}</span><span className="font-medium text-slate-800">{avg}%</span></div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-600 rounded-full" style={{ width: `${avg}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (page === "fees") {
    return (
      <div>
        <PageHeader title="المصروفات والفواتير" desc="متابعة الأقساط والمدفوعات" />
        <Card padded={false}>
          <table className="w-full">
            <thead className="border-b border-slate-100">
              <tr><Th>الطالب</Th><Th>الفصل</Th><Th>حالة السداد</Th></tr>
            </thead>
            <tbody>
              {data.students.map((s) => (
                <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <Td className="font-medium text-slate-900">{s.name}</Td>
                  <Td>{s.cls}</Td>
                  <Td><Badge tone={s.fees === "مسدد" ? "green" : "red"}>{s.fees}</Badge></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    );
  }

  if (page === "notifications") return <NotificationsPage data={data} role="schooladmin" />;
  return null;
}

/* --------------------------------- TEACHER ---------------------------------- */

function TeacherPages({ page, data, setData, notify }) {
  const [hwOpen, setHwOpen] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  const [hwForm, setHwForm] = useState({ title: "", subject: "رياضيات", cls: "3A", due: "اليوم" });
  const [examForm, setExamForm] = useState({ title: "", subject: "علوم", duration: 15, date: "" });
  const [attClass, setAttClass] = useState("3A");
  const attList = data.attendance[attClass] || data.attendance["3A"];

  const setAttStatus = (id, status) => {
    setData((d) => ({
      ...d,
      attendance: {
        ...d.attendance,
        [attClass]: (d.attendance[attClass] || d.attendance["3A"]).map((s) => (s.id === id ? { ...s, status } : s)),
      },
    }));
  };

  if (page === "dashboard") {
    return (
      <div>
        <PageHeader title="لوحة تحكم المعلم" desc="أ. منى سعيد - رياضيات" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={Calendar} label="حصصي اليوم" value="4" tone="blue" />
          <StatCard icon={BookOpen} label="الواجبات المفتوحة" value={data.homework.length} tone="teal" />
          <StatCard icon={ClipboardList} label="الامتحانات القادمة" value={data.exams.length} tone="amber" />
          <StatCard icon={AlertTriangle} label="طلاب متعثرون" value="3" tone="red" />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Card>
            <p className="font-bold text-slate-900 mb-3">حصص اليوم</p>
            <div className="space-y-2">
              {[["08:00", "3A", "رياضيات"], ["10:00", "2B", "رياضيات"], ["12:00", "1A", "رياضيات"], ["13:30", "3A", "مراجعة"]].map(([t, c, s], i) => (
                <div key={i} className="flex items-center justify-between text-sm py-2 border-b border-slate-50 last:border-0">
                  <span className="text-slate-400 w-14">{t}</span>
                  <span className="flex-1 text-slate-700">{s} - فصل {c}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <p className="font-bold text-slate-900 mb-3">متوسط درجات الفصل</p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={data.classes.map((c) => ({ cls: c, avg: Math.round(data.students.filter((s) => s.cls === c).reduce((a, b) => a + b.avg, 0) / (data.students.filter((s) => s.cls === c).length || 1)) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="cls" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="avg" fill="#0EA5A0" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    );
  }

  if (page === "homework") {
    return (
      <div>
        <PageHeader
          title="الواجبات"
          desc={`${data.homework.length} واجب منشور`}
          action={
            <button onClick={() => setHwOpen(true)} className="flex items-center gap-2 bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-blue-800">
              <PlusCircle size={16} /> إنشاء واجب
            </button>
          }
        />
        <div className="space-y-3">
          {data.homework.map((h) => (
            <Card key={h.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{h.title}</p>
                <p className="text-xs text-slate-400 mt-1">{h.subject} · فصل {h.cls} · موعد التسليم: {h.due}</p>
              </div>
              <Badge tone={h.status === "مستحق" ? "amber" : "blue"}>{h.status}</Badge>
            </Card>
          ))}
        </div>
        <Modal open={hwOpen} onClose={() => setHwOpen(false)} title="إنشاء واجب جديد">
          <div className="space-y-3">
            <input placeholder="عنوان الواجب" value={hwForm.title} onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
            <div className="grid grid-cols-2 gap-3">
              <select value={hwForm.cls} onChange={(e) => setHwForm({ ...hwForm, cls: e.target.value })} className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500">
                {data.classes.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={hwForm.due} onChange={(e) => setHwForm({ ...hwForm, due: e.target.value })} className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500">
                <option>اليوم</option><option>غدًا</option><option>الأسبوع القادم</option>
              </select>
            </div>
            <div className="border border-dashed border-slate-300 rounded-xl p-4 text-center text-xs text-slate-400">
              📎 إرفاق ملف PDF أو رابط يوتيوب (تجريبي)
            </div>
            <button
              onClick={() => {
                if (!hwForm.title) return;
                setData((d) => ({ ...d, homework: [{ id: Date.now(), subject: hwForm.subject, title: hwForm.title, cls: hwForm.cls, due: hwForm.due, status: "مستحق" }, ...d.homework] }));
                setHwForm({ title: "", subject: "رياضيات", cls: "3A", due: "اليوم" });
                setHwOpen(false);
                notify("تم نشر الواجب بنجاح ✅");
              }}
              className="w-full bg-blue-700 text-white font-medium py-2.5 rounded-xl hover:bg-blue-800 mt-2"
            >
              نشر الواجب
            </button>
          </div>
        </Modal>
      </div>
    );
  }

  if (page === "exams") {
    return (
      <div>
        <PageHeader
          title="الامتحانات"
          desc={`${data.exams.length} امتحان`}
          action={
            <button onClick={() => setExamOpen(true)} className="flex items-center gap-2 bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-blue-800">
              <PlusCircle size={16} /> إنشاء امتحان
            </button>
          }
        />
        <div className="space-y-3">
          {data.exams.map((ex) => (
            <Card key={ex.id}>
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium text-slate-900">{ex.title}</p>
                <Badge tone="blue">{ex.questions.length} سؤال</Badge>
              </div>
              <p className="text-xs text-slate-400">{ex.subject} · فصل {ex.cls} · المدة {ex.duration} دقيقة · {ex.date}</p>
            </Card>
          ))}
        </div>
        <Modal open={examOpen} onClose={() => setExamOpen(false)} title="إنشاء امتحان جديد" wide>
          <div className="space-y-3">
            <input placeholder="عنوان الامتحان" value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" placeholder="المدة (دقيقة)" value={examForm.duration} onChange={(e) => setExamForm({ ...examForm, duration: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
              <input placeholder="الموعد" value={examForm.date} onChange={(e) => setExamForm({ ...examForm, date: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
            </div>
            <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500">
              أنواع الأسئلة المتاحة: اختيار من متعدد، صح/خطأ، إكمال الفراغ، سؤال مقالي. سيتم إضافة الأسئلة تلقائيًا من بنك الأسئلة التجريبي بعد الحفظ.
            </div>
            <button
              onClick={() => {
                if (!examForm.title) return;
                setData((d) => ({
                  ...d,
                  exams: [{
                    id: Date.now(), title: examForm.title, subject: examForm.subject, cls: "3A",
                    duration: Number(examForm.duration) || 10, date: examForm.date || "قريبًا", attempts: 1,
                    questions: d.exams[0].questions,
                  }, ...d.exams],
                }));
                setExamForm({ title: "", subject: "علوم", duration: 15, date: "" });
                setExamOpen(false);
                notify("تم إنشاء الامتحان بنجاح ✅");
              }}
              className="w-full bg-blue-700 text-white font-medium py-2.5 rounded-xl hover:bg-blue-800 mt-2"
            >
              حفظ الامتحان
            </button>
          </div>
        </Modal>
      </div>
    );
  }

  if (page === "attendance") {
    return (
      <div>
        <PageHeader
          title="تسجيل الحضور"
          desc="اضغط لتغيير حالة الطالب"
          action={
            <select value={attClass} onChange={(e) => setAttClass(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none">
              {data.classes.map((c) => <option key={c}>{c}</option>)}
            </select>
          }
        />
        <Card padded={false}>
          <table className="w-full">
            <thead className="border-b border-slate-100"><tr><Th>الطالب</Th><Th>الحالة</Th><Th>تغيير</Th></tr></thead>
            <tbody>
              {attList.map((s) => (
                <tr key={s.id} className="border-b border-slate-50 last:border-0">
                  <Td className="font-medium text-slate-900">{s.name}</Td>
                  <Td>
                    <Badge tone={s.status === "حاضر" ? "green" : s.status === "غائب" ? "red" : "amber"}>{s.status}</Badge>
                  </Td>
                  <Td>
                    <div className="flex gap-1.5">
                      <button onClick={() => setAttStatus(s.id, "حاضر")} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"><Check size={14} /></button>
                      <button onClick={() => setAttStatus(s.id, "متأخر")} className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"><Clock size={14} /></button>
                      <button onClick={() => setAttStatus(s.id, "غائب")} className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"><XCircle size={14} /></button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    );
  }

  if (page === "challenge") return <ChallengeEvalPage data={data} notify={notify} teacherView />;
  return null;
}

/* --------------------------------- STUDENT ---------------------------------- */

function StudentPages({ page, setPage, data, setData, notify }) {
  const [examStage, setExamStage] = useState("list"); // list | taking | result
  const [activeExam, setActiveExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [qIndex, setQIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [lastResult, setLastResult] = useState(null);
  const timerRef = useRef(null);

  const startExam = (exam) => {
    setActiveExam(exam);
    setAnswers({});
    setQIndex(0);
    setSecondsLeft(exam.duration * 60);
    setExamStage("taking");
  };

  const submitExam = () => {
    clearInterval(timerRef.current);
    const gradable = activeExam.questions.filter((q) => q.type === "mc" || q.type === "tf");
    let correct = 0;
    gradable.forEach((q) => {
      const a = answers[q.id];
      if (q.type === "mc" && a === q.correct) correct++;
      if (q.type === "tf" && a === q.correct) correct++;
    });
    const pending = activeExam.questions.filter((q) => q.type === "essay").length;
    const percentage = Math.round((correct / gradable.length) * 100);
    const result = { correct, total: gradable.length, percentage, pending, pass: percentage >= 50, examTitle: activeExam.title };
    setLastResult(result);
    setData((d) => ({ ...d, results: [result, ...d.results] }));
    setExamStage("result");
  };

  useEffect(() => {
    if (examStage !== "taking") return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { clearInterval(timerRef.current); submitExam(); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line
  }, [examStage]);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  if (page === "dashboard") {
    return (
      <div>
        <div className="bg-gradient-to-l from-blue-700 to-blue-600 rounded-2xl p-6 text-white mb-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-xl font-bold">صباح الخير يا أحمد 👋</p>
            <p className="text-blue-100 text-sm mt-1">عندك حصتان اليوم وواجب رياضيات مستحق</p>
          </div>
          <div className="flex gap-6 text-center">
            <div><p className="text-2xl font-bold">#2</p><p className="text-xs text-blue-100">ترتيب فصلك</p></div>
            <div><p className="text-2xl font-bold">840</p><p className="text-xs text-blue-100">نقاط التحدي</p></div>
          </div>
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <Card>
            <p className="font-bold text-slate-900 mb-3 flex items-center gap-2"><Calendar size={16} className="text-blue-600" /> جدول اليوم</p>
            <div className="space-y-2 text-sm">
              {[["08:00", "رياضيات"], ["10:00", "علوم"], ["12:00", "لغة عربية"]].map(([t, s], i) => (
                <div key={i} className="flex justify-between py-1.5 border-b border-slate-50 last:border-0"><span className="text-slate-400">{t}</span><span className="text-slate-700">{s}</span></div>
              ))}
            </div>
          </Card>
          <Card>
            <p className="font-bold text-slate-900 mb-3 flex items-center gap-2"><BookOpen size={16} className="text-blue-600" /> الواجبات</p>
            {data.homework.map((h) => (
              <div key={h.id} className="flex justify-between items-center py-1.5 text-sm border-b border-slate-50 last:border-0">
                <span className="text-slate-700">{h.subject}</span>
                <Badge tone={h.status === "مستحق" ? "amber" : "blue"}>{h.due}</Badge>
              </div>
            ))}
          </Card>
          <Card>
            <p className="font-bold text-slate-900 mb-3 flex items-center gap-2"><ClipboardList size={16} className="text-blue-600" /> الامتحانات القادمة</p>
            {data.exams.map((e) => (
              <div key={e.id} className="flex justify-between items-center py-1.5 text-sm border-b border-slate-50 last:border-0">
                <span className="text-slate-700">{e.subject}</span>
                <span className="text-slate-400 text-xs">{e.date}</span>
              </div>
            ))}
          </Card>
        </div>
        <div className="grid lg:grid-cols-2 gap-4 mt-4">
          <Card>
            <p className="font-bold text-slate-900 mb-3">آخر النتائج</p>
            {data.results.length === 0 ? <EmptyState text="لا توجد نتائج بعد" /> : (
              data.results.slice(0, 3).map((r, i) => (
                <div key={i} className="flex justify-between items-center py-1.5 text-sm border-b border-slate-50 last:border-0">
                  <span className="text-slate-700">{r.examTitle}</span>
                  <Badge tone={r.pass ? "green" : "red"}>{r.percentage}%</Badge>
                </div>
              ))
            )}
          </Card>
          <Card>
            <p className="font-bold text-slate-900 mb-3">نسبة الحضور</p>
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold text-blue-700">94%</div>
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-600 rounded-full" style={{ width: "94%" }} /></div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (page === "homework") {
    return (
      <div>
        <PageHeader title="الواجبات" desc="واجباتك الحالية" />
        <div className="space-y-3">
          {data.homework.map((h) => (
            <Card key={h.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{h.title}</p>
                <p className="text-xs text-slate-400 mt-1">{h.subject} · موعد التسليم: {h.due}</p>
              </div>
              <button onClick={() => notify("تم فتح الواجب 📄")} className="text-sm font-medium text-blue-700 hover:underline">عرض الواجب</button>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (page === "exams") {
    if (examStage === "list") {
      return (
        <div>
          <PageHeader title="الامتحانات" desc="امتحاناتك المتاحة" />
          <div className="space-y-3">
            {data.exams.map((ex) => (
              <Card key={ex.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900">{ex.title}</p>
                  <p className="text-xs text-slate-400 mt-1">{ex.questions.length} سؤال · المدة {ex.duration} دقيقة · {ex.date}</p>
                </div>
                <button onClick={() => startExam(ex)} className="bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-blue-800">بدء الامتحان</button>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    if (examStage === "taking") {
      const q = activeExam.questions[qIndex];
      return (
        <div>
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="font-bold text-slate-900">{activeExam.title}</p>
              <p className="text-xs text-slate-400">السؤال {qIndex + 1} من {activeExam.questions.length}</p>
            </div>
            <div className="flex items-center gap-2 bg-red-50 text-red-700 font-bold px-3 py-1.5 rounded-xl text-sm">
              <Clock size={15} /> {fmt(secondsLeft)}
            </div>
          </div>
          <Card>
            <p className="font-medium text-slate-900 mb-4">{q.text}</p>
            {q.type === "mc" && (
              <div className="space-y-2">
                {q.options.map((opt, i) => (
                  <button key={i} onClick={() => setAnswers({ ...answers, [q.id]: i })}
                    className={`w-full text-right border rounded-xl px-4 py-2.5 text-sm transition-colors ${answers[q.id] === i ? "border-blue-600 bg-blue-50 text-blue-700 font-medium" : "border-slate-200 hover:bg-slate-50"}`}>
                    {opt}
                  </button>
                ))}
              </div>
            )}
            {q.type === "tf" && (
              <div className="flex gap-3">
                {[["صح", true], ["خطأ", false]].map(([label, val]) => (
                  <button key={label} onClick={() => setAnswers({ ...answers, [q.id]: val })}
                    className={`flex-1 border rounded-xl px-4 py-2.5 text-sm ${answers[q.id] === val ? "border-blue-600 bg-blue-50 text-blue-700 font-medium" : "border-slate-200 hover:bg-slate-50"}`}>
                    {label}
                  </button>
                ))}
              </div>
            )}
            {q.type === "fill" && (
              <input value={answers[q.id] || ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                placeholder="اكتب إجابتك هنا" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
            )}
            {q.type === "essay" && (
              <textarea value={answers[q.id] || ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                rows={4} placeholder="اكتب إجابتك المقالية هنا" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
            )}
          </Card>
          <div className="flex items-center justify-between mt-4">
            <button disabled={qIndex === 0} onClick={() => setQIndex((i) => i - 1)}
              className="flex items-center gap-1 text-sm font-medium text-slate-500 disabled:opacity-30 px-4 py-2">
              <ChevronRight size={16} /> السابق
            </button>
            {qIndex < activeExam.questions.length - 1 ? (
              <button onClick={() => setQIndex((i) => i + 1)} className="flex items-center gap-1 bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-blue-800">
                التالي <ChevronLeft size={16} />
              </button>
            ) : (
              <button onClick={submitExam} className="bg-emerald-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-emerald-700">تسليم الامتحان</button>
            )}
          </div>
        </div>
      );
    }

    if (examStage === "result") {
      return (
        <div>
          <PageHeader title="نتيجة الامتحان" desc={activeExam.title} />
          <Card className="text-center mb-5">
            <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-3 ${lastResult.pass ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
              {lastResult.pass ? <CheckCircle2 size={28} /> : <XCircle size={28} />}
            </div>
            <p className="text-3xl font-bold text-slate-900">{lastResult.percentage}%</p>
            <p className="text-sm text-slate-500 mt-1">{lastResult.correct} إجابة صحيحة من {lastResult.total}</p>
            <Badge tone={lastResult.pass ? "green" : "red"}>{lastResult.pass ? "ناجح" : "راسب"}</Badge>
            {lastResult.pending > 0 && <p className="text-xs text-slate-400 mt-3">يوجد {lastResult.pending} سؤال مقالي قيد المراجعة من المعلم</p>}
          </Card>
          <p className="font-bold text-slate-900 mb-3">مراجعة الإجابات</p>
          <div className="space-y-3">
            {activeExam.questions.filter((q) => q.type === "mc" || q.type === "tf").map((q) => {
              const a = answers[q.id];
              const isCorrect = a === q.correct;
              return (
                <Card key={q.id} className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-800">{q.text}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      إجابتك: {q.type === "mc" ? (q.options[a] ?? "لم تُجب") : a === undefined ? "لم تُجب" : a ? "صح" : "خطأ"}
                    </p>
                  </div>
                  {isCorrect ? <CheckCircle2 size={18} className="text-emerald-600 shrink-0" /> : <XCircle size={18} className="text-red-500 shrink-0" />}
                </Card>
              );
            })}
          </div>
          <button onClick={() => { setExamStage("list"); setPage("exams"); }} className="w-full mt-5 bg-blue-700 text-white font-medium py-2.5 rounded-xl hover:bg-blue-800">
            العودة لقائمة الامتحانات
          </button>
        </div>
      );
    }
  }

  if (page === "aicoach") return <AiCoachPage data={data} setData={setData} setPage={setPage} />;
  if (page === "challenge") return <ChallengeEvalPage data={data} />;
  return null;
}

/* -------------------------------- AI COACH ---------------------------------- */

function AiCoachPage({ data, setData, setPage }) {
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [data.aiChat]);

  const pushMsgs = (msgs) => setData((d) => ({ ...d, aiChat: [...d.aiChat, ...msgs] }));

  const handleQuick = (type) => {
    if (type === "help") {
      pushMsgs([
        { sender: "user", text: "ساعدني في الواجب" },
        { sender: "ai", text: "بالتأكيد! الواجب عن حل المعادلات من الدرجة الأولى. جرّب تبدأ بعزل المتغير x في الطرف الأيمن، وقولّي وصلت لإيه." },
      ]);
    } else if (type === "view") {
      pushMsgs([{ sender: "user", text: "عرض الواجب" }, { sender: "ai", text: "تمام، هوديك لصفحة الواجبات دلوقتي 📄" }]);
      setTimeout(() => setPage("homework"), 700);
    } else if (type === "plan") {
      pushMsgs([
        { sender: "user", text: "نعم، نراجعهم معًا" },
        { sender: "ai", text: "رائع! هنبدأ بمراجعة سريعة لدرس المعادلات، وبعدها تمرين قصير على القسمة الطويلة. جاهز؟" },
      ]);
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { sender: "user", text: input };
    const reply = { sender: "ai", text: "فهمت! هرتبلك خطة مذاكرة بسيطة على أساس كده. تحب نبدأ بمراجعة سريعة للدرس الأخير؟" };
    pushMsgs([userMsg, reply]);
    setInput("");
  };

  // one-time follow-up nudge
  useEffect(() => {
    if (data.aiChat.length === 2) {
      const t = setTimeout(() => pushMsgs([{ sender: "ai", text: "أنت متأخر خطوتين عن الخطة الأسبوعية، تحب نراجعهم معًا؟" }]), 600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line
  }, []);

  return (
    <div className="max-w-2xl">
      <PageHeader title="المدرّب الذكي" desc="مساعدك الشخصي للمذاكرة (بيانات تجريبية)" />
      <Card padded={false} className="flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {data.aiChat.map((m, i) => (
            <div key={i} className={`flex ${m.sender === "user" ? "justify-start" : "justify-end"}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${m.sender === "user" ? "bg-slate-100 text-slate-800" : "bg-blue-700 text-white"}`}>
                {m.text}
              </div>
            </div>
          ))}
          {data.aiChat.length <= 2 && (
            <div className="flex justify-end gap-2 flex-wrap">
              <button onClick={() => handleQuick("help")} className="bg-blue-50 text-blue-700 text-xs font-medium px-3 py-2 rounded-xl hover:bg-blue-100">ساعدني في الواجب</button>
              <button onClick={() => handleQuick("view")} className="bg-blue-50 text-blue-700 text-xs font-medium px-3 py-2 rounded-xl hover:bg-blue-100">عرض الواجب</button>
            </div>
          )}
          {data.aiChat.some((m) => m.text.includes("خطوتين")) && !data.aiChat.some((m) => m.text.includes("مراجعة سريعة لدرس")) && (
            <div className="flex justify-end">
              <button onClick={() => handleQuick("plan")} className="bg-blue-50 text-blue-700 text-xs font-medium px-3 py-2 rounded-xl hover:bg-blue-100">نعم، نراجعهم معًا</button>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <div className="flex items-center gap-2 border-t border-slate-100 p-3">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="اكتب رسالتك..." className="flex-1 bg-slate-50 rounded-xl px-3 py-2.5 text-sm outline-none" />
          <button onClick={handleSend} className="bg-blue-700 text-white p-2.5 rounded-xl hover:bg-blue-800"><Send size={16} /></button>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------ WEEKLY CHALLENGE ----------------------------- */

function ChallengeEvalPage({ data, notify, teacherView }) {
  const [clean, setClean] = useState(4);
  const [behavior, setBehavior] = useState(4);
  const sorted = [...data.challenge].sort((a, b) => b.points - a.points);
  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div>
      <PageHeader title="التحدي الأسبوعي بين الفصول" desc="النقاط تُحسب من الأداء، الواجبات، الحضور، السداد، النظافة والسلوك" />
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {sorted.map((c, i) => (
          <Card key={c.cls} className="text-center">
            <p className="text-3xl mb-1">{medals[i] || "🏅"}</p>
            <p className="font-bold text-slate-900">فصل {c.cls}</p>
            <p className="text-2xl font-bold text-blue-700 mt-1">{c.points}</p>
            <p className="text-xs text-slate-400">نقطة</p>
          </Card>
        ))}
      </div>
      <Card className="mb-6">
        <p className="font-bold text-slate-900 mb-4">تفاصيل النقاط</p>
        <div className="space-y-4">
          {sorted.map((c) => (
            <div key={c.cls}>
              <p className="text-sm font-medium text-slate-700 mb-2">فصل {c.cls}</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs">
                {[["الامتحانات", c.exam], ["الواجبات", c.homework], ["الحضور", c.attendance], ["السداد", c.fees], ["النظافة", c.cleanliness], ["السلوك", c.behavior]].map(([label, val]) => (
                  <div key={label} className="bg-slate-50 rounded-lg p-2 text-center">
                    <p className="text-slate-400">{label}</p>
                    <p className="font-bold text-slate-800">{val}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
      {teacherView && (
        <Card>
          <p className="font-bold text-slate-900 mb-4">تقييم الفصل هذا الأسبوع</p>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-slate-600 mb-2">النظافة: {clean}/5</p>
              <input type="range" min="1" max="5" value={clean} onChange={(e) => setClean(Number(e.target.value))} className="w-full accent-blue-700" />
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-2">السلوك: {behavior}/5</p>
              <input type="range" min="1" max="5" value={behavior} onChange={(e) => setBehavior(Number(e.target.value))} className="w-full accent-blue-700" />
            </div>
          </div>
          <button onClick={() => notify("تم حفظ التقييم بنجاح ✅")} className="mt-5 bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-blue-800">
            حفظ التقييم
          </button>
        </Card>
      )}
    </div>
  );
}

/* ----------------------------------- PARENT ----------------------------------- */

function ParentPages({ page, data }) {
  const [activeChild, setActiveChild] = useState(data.parentChildren[0].id);
  const child = data.parentChildren.find((c) => c.id === activeChild);
  const [chatInput, setChatInput] = useState("");
  const [chat, setChat] = useState(data.schoolChat);

  if (page === "dashboard") {
    return (
      <div>
        <PageHeader title="لوحة تحكم ولي الأمر" desc="متابعة أبنائك أكاديميًا وماليًا" />
        <div className="flex gap-2 mb-5 flex-wrap">
          {data.parentChildren.map((c) => (
            <button key={c.id} onClick={() => setActiveChild(c.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border ${activeChild === c.id ? "bg-blue-700 text-white border-blue-700" : "bg-white text-slate-600 border-slate-200"}`}>
              {c.name} · {c.cls}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={TrendingUp} label="نسبة الحضور" value={`${child.attendance}%`} tone="blue" />
          <StatCard icon={Star} label="المعدل العام" value={`${child.avg}%`} tone="teal" />
          <StatCard icon={DollarSign} label="مصروفات مستحقة" value={`${child.fees} ج.م`} tone={child.fees > 0 ? "red" : "amber"} />
          <StatCard icon={BookOpen} label="واجبات هذا الأسبوع" value="2" tone="amber" />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Card>
            <p className="font-bold text-slate-900 mb-3">الواجبات</p>
            {data.homework.map((h) => (
              <div key={h.id} className="flex justify-between items-center py-1.5 text-sm border-b border-slate-50 last:border-0">
                <span className="text-slate-700">{h.subject}</span>
                <Badge tone={h.status === "مستحق" ? "amber" : "blue"}>{h.due}</Badge>
              </div>
            ))}
          </Card>
          <Card>
            <p className="font-bold text-slate-900 mb-3">الفواتير</p>
            <div className="flex items-center justify-between text-sm py-2">
              <span className="text-slate-700">القسط الثاني - الفصل الدراسي</span>
              <Badge tone={child.fees > 0 ? "red" : "green"}>{child.fees > 0 ? "غير مسدد" : "مسدد"}</Badge>
            </div>
            {child.fees > 0 && <p className="text-xs text-slate-400 mt-1">المبلغ المستحق: {child.fees} جنيه</p>}
          </Card>
        </div>
      </div>
    );
  }

  if (page === "notifications") return <NotificationsPage data={data} role="parent" />;

  if (page === "chat") {
    return (
      <div className="max-w-2xl">
        <PageHeader title="التواصل مع المدرسة" desc="إدارة مدرسة النور الدولية" />
        <Card padded={false} className="flex flex-col h-[480px]">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chat.map((m, i) => (
              <div key={i} className={`flex ${m.sender === "parent" ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${m.sender === "parent" ? "bg-slate-100 text-slate-800" : "bg-blue-700 text-white"}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 p-3">
            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && chatInput.trim()) { setChat([...chat, { sender: "parent", text: chatInput }]); setChatInput(""); setTimeout(() => setChat((c) => [...c, { sender: "school", text: "شكرًا لتواصلكم، سيتم الرد خلال يوم عمل." }]), 800); } }}
              placeholder="اكتب رسالتك..." className="flex-1 bg-slate-50 rounded-xl px-3 py-2.5 text-sm outline-none" />
            <button onClick={() => { if (!chatInput.trim()) return; setChat([...chat, { sender: "parent", text: chatInput }]); setChatInput(""); setTimeout(() => setChat((c) => [...c, { sender: "school", text: "شكرًا لتواصلكم، سيتم الرد خلال يوم عمل." }]), 800); }}
              className="bg-blue-700 text-white p-2.5 rounded-xl hover:bg-blue-800"><Send size={16} /></button>
          </div>
        </Card>
      </div>
    );
  }
  return null;
}

/* ---------------------------------- SHARED ------------------------------------ */

function NotificationsPage({ data, role }) {
  const items = data.notifications.filter((n) => n.role === role);
  return (
    <div>
      <PageHeader title="مركز الإشعارات" desc={`${items.length} إشعار`} />
      {items.length === 0 ? <EmptyState icon={Bell} text="لا توجد إشعارات جديدة" /> : (
        <div className="space-y-2">
          {items.map((n) => (
            <Card key={n.id} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center shrink-0"><Bell size={15} /></div>
              <div className="flex-1">
                <p className="text-sm text-slate-800">{n.text}</p>
                <p className="text-xs text-slate-400 mt-0.5">{n.time}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ----------------------------------- APP ROOT ---------------------------------- */

export default function App() {
  const [role, setRole] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [data, setData] = useState(initialData);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const pickRole = (r) => {
    setRole(r);
    setPage("dashboard");
  };

  const switchRole = () => {
    setRole(null);
  };

  if (!role) return <RoleSelect onPick={pickRole} />;

  const notifCount = data.notifications.filter((n) => n.role === role).length;

  const renderPage = () => {
    const bell = () => setPage("notifications");
    switch (role) {
      case "superadmin": return <SuperAdminPages page={page} data={data} setData={setData} />;
      case "schooladmin": return <SchoolAdminPages page={page} data={data} setData={setData} notify={notify} />;
      case "teacher": return <TeacherPages page={page} data={data} setData={setData} notify={notify} />;
      case "student": return <StudentPages page={page} setPage={setPage} data={data} setData={setData} notify={notify} />;
      case "parent": return <ParentPages page={page} data={data} />;
      default: return null;
    }
  };

  return (
    <div style={{ fontFamily: FONT }} dir="rtl" className="min-h-screen bg-slate-50">
      <Sidebar role={role} page={page} setPage={setPage} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} onSwitchRole={switchRole} />
      <div className="md:mr-64">
        <Header role={role} setMobileOpen={setMobileOpen} notifCount={role !== "superadmin" || page !== "notifications" ? notifCount : 0} onBell={() => setPage("notifications")} />
        <main className="p-4 md:p-6">{renderPage()}</main>
      </div>
      <Toast toast={toast} />
    </div>
  );
                  }
