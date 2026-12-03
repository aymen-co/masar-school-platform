import {
  Bell,
  BookOpen,
  Bot,
  ClipboardCheck,
  ClipboardList,
  FileBarChart,
  GraduationCap,
  LayoutDashboard,
  MessageCircle,
  School,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';

// Sidebar entries per role. The keys match the page components in src/pages.
export const NAV = {
  superadmin: [
    { key: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { key: 'schools', label: 'المدارس', icon: School },
    { key: 'notifications', label: 'الإشعارات', icon: Bell },
  ],
  schooladmin: [
    { key: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { key: 'students', label: 'الطلاب', icon: Users },
    { key: 'teachers', label: 'المدرسون', icon: GraduationCap },
    { key: 'reports', label: 'التقارير', icon: FileBarChart },
    { key: 'fees', label: 'المصروفات', icon: Wallet },
    { key: 'notifications', label: 'الإشعارات', icon: Bell },
  ],
  teacher: [
    { key: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { key: 'homework', label: 'الواجبات', icon: BookOpen },
    { key: 'exams', label: 'الامتحانات', icon: ClipboardList },
    { key: 'attendance', label: 'الحضور', icon: ClipboardCheck },
    { key: 'challenge', label: 'التحدي الأسبوعي', icon: Trophy },
  ],
  student: [
    { key: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { key: 'homework', label: 'الواجبات', icon: BookOpen },
    { key: 'exams', label: 'الامتحانات', icon: ClipboardList },
    { key: 'aicoach', label: 'المدرّب الذكي', icon: Bot },
    { key: 'challenge', label: 'التحدي الأسبوعي', icon: Trophy },
  ],
  parent: [
    { key: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { key: 'notifications', label: 'الإشعارات', icon: Bell },
    { key: 'chat', label: 'التواصل مع المدرسة', icon: MessageCircle },
  ],
};

export const ROLE_LABEL = {
  superadmin: 'مدير المنصة',
  schooladmin: 'مدير المدرسة',
  teacher: 'المعلم',
  student: 'الطالب',
  parent: 'ولي الأمر',
};

// The role cards on the sign-in screen, and the demo account each one uses.
export const ROLES = [
  {
    key: 'superadmin',
    label: 'مدير المنصة',
    desc: 'إدارة المدارس والاشتراكات',
    icon: School,
    tone: 'from-blue-600 to-blue-800',
    email: 'superadmin@masar.demo',
    person: 'عمر الجندي',
  },
  {
    key: 'schooladmin',
    label: 'مدير المدرسة',
    desc: 'إدارة الطلاب والمعلمين والمصروفات',
    icon: LayoutDashboard,
    tone: 'from-indigo-600 to-indigo-800',
    email: 'schooladmin@masar.demo',
    person: 'أ. ريهام مصطفى',
  },
  {
    key: 'teacher',
    label: 'المعلم',
    desc: 'الواجبات والامتحانات والحضور',
    icon: GraduationCap,
    tone: 'from-teal-600 to-teal-800',
    email: 'teacher@masar.demo',
    person: 'أ. منى سعيد',
  },
  {
    key: 'student',
    label: 'الطالب',
    desc: 'جدولي وواجباتي وتقدمي',
    icon: BookOpen,
    tone: 'from-amber-500 to-amber-700',
    email: 'student@masar.demo',
    person: 'أحمد محمد',
  },
  {
    key: 'parent',
    label: 'ولي الأمر',
    desc: 'متابعة أبنائي أكاديميًا وماليًا',
    icon: Users,
    tone: 'from-rose-500 to-rose-700',
    email: 'parent@masar.demo',
    person: 'محمد أحمد',
  },
];
