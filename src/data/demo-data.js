// A self-contained copy of the demo school, used only when the API cannot be
// reached (for example the static build published without a server). Every
// screen still renders and the forms still respond, but nothing is saved.

const DAY = 24 * 60 * 60 * 1000;

const iso = (offsetMs = 0) => new Date(Date.now() + offsetMs).toISOString();
const dateOnly = (offsetDays = 0) => new Date(Date.now() + offsetDays * DAY).toISOString().slice(0, 10);

export const DEMO_PASSWORD = 'masar1234';

const schools = [
  { id: 1, name: 'مدرسة النور الدولية', studentsCount: 640, plan: 'pro', status: 'active', expiresOn: '2026-08-01' },
  { id: 2, name: 'أكاديمية المستقبل', studentsCount: 310, plan: 'basic', status: 'active', expiresOn: '2026-01-15' },
  { id: 3, name: 'مدارس الرواد', studentsCount: 890, plan: 'pro', status: 'active', expiresOn: '2027-02-20' },
  { id: 4, name: 'مدرسة الأمل الأهلية', studentsCount: 150, plan: 'basic', status: 'inactive', expiresOn: '2025-11-01' },
];

const revenueTrend = [
  { month: 'أبريل', amount: 82 },
  { month: 'مايو', amount: 91 },
  { month: 'يونيو', amount: 88 },
  { month: 'يوليو', amount: 104 },
  { month: 'أغسطس', amount: 121 },
  { month: 'سبتمبر', amount: 134 },
];

const complaints = [
  { id: 1, school: 'مدرسة الأمل الأهلية', subject: 'تأخر في الدعم الفني', status: 'open' },
  { id: 2, school: 'أكاديمية المستقبل', subject: 'استفسار عن الفوترة', status: 'resolved' },
];

const classes = ['1A', '2B', '3A'];

const teachers = [
  { id: 1, name: 'أ. منى سعيد', subject: 'رياضيات', deliveryStatus: 'late' },
  { id: 2, name: 'أ. كريم عادل', subject: 'علوم', deliveryStatus: 'on_time' },
  { id: 3, name: 'أ. هبة فتحي', subject: 'لغة عربية', deliveryStatus: 'on_time' },
];

const students = [
  { id: 1, name: 'أحمد محمد', classCode: '3A', attendance: 94, average: 87, feesStatus: 'late', feesDue: 1500 },
  { id: 2, name: 'سارة علي', classCode: '3A', attendance: 88, average: 92, feesStatus: 'late', feesDue: 1200 },
  { id: 3, name: 'يوسف حسن', classCode: '2B', attendance: 76, average: 65, feesStatus: 'paid', feesDue: 0 },
  { id: 4, name: 'مريم خالد', classCode: '1A', attendance: 99, average: 95, feesStatus: 'paid', feesDue: 0 },
  { id: 5, name: 'علي إبراهيم', classCode: '2B', attendance: 81, average: 71, feesStatus: 'late', feesDue: 900 },
  { id: 6, name: 'لينا محمد', classCode: '1A', attendance: 98, average: 91, feesStatus: 'paid', feesDue: 0 },
  { id: 7, name: 'محمد طارق', classCode: '3A', attendance: 91, average: 79, feesStatus: 'paid', feesDue: 0 },
  { id: 8, name: 'ندى وليد', classCode: '3A', attendance: 89, average: 84, feesStatus: 'paid', feesDue: 0 },
];

const timetable = [
  { id: 1, classCode: '3A', subject: 'رياضيات', startsAt: '08:00', teacherName: 'أ. منى سعيد' },
  { id: 2, classCode: '2B', subject: 'رياضيات', startsAt: '10:00', teacherName: 'أ. منى سعيد' },
  { id: 3, classCode: '1A', subject: 'رياضيات', startsAt: '12:00', teacherName: 'أ. منى سعيد' },
  { id: 4, classCode: '3A', subject: 'مراجعة', startsAt: '13:30', teacherName: 'أ. منى سعيد' },
  { id: 5, classCode: '3A', subject: 'علوم', startsAt: '10:00', teacherName: 'أ. كريم عادل' },
  { id: 6, classCode: '3A', subject: 'لغة عربية', startsAt: '12:00', teacherName: 'أ. هبة فتحي' },
];

const homework = [
  { id: 1, subject: 'رياضيات', title: 'تمارين المعادلات - الوحدة 4', classCode: '3A', dueOn: dateOnly(0) },
  { id: 2, subject: 'علوم', title: 'تقرير عن الدورة الدموية', classCode: '3A', dueOn: dateOnly(1) },
];

const exams = [
  {
    id: 1,
    title: 'امتحان العلوم - الفصل الثالث',
    subject: 'علوم',
    classCode: '3A',
    durationMinutes: 10,
    scheduledAt: iso(DAY),
    questionCount: 5,
    questions: [
      {
        id: 1,
        type: 'mc',
        text: 'ما هو عضو الجسم المسؤول عن ضخ الدم؟',
        options: ['الرئة', 'القلب', 'الكبد', 'المعدة'],
        correctIndex: 1,
      },
      { id: 2, type: 'tf', text: 'الشرايين تحمل الدم من القلب إلى الجسم.', options: null, correctBool: true },
      { id: 3, type: 'mc', text: 'كم عدد حجرات القلب؟', options: ['اثنان', 'ثلاثة', 'أربعة', 'خمسة'], correctIndex: 2 },
      { id: 4, type: 'fill', text: 'اسم العالم مكتشف الدورة الدموية هو ______.', options: null },
      { id: 5, type: 'essay', text: 'اشرح بإيجاز وظيفة الرئتين في الجهاز التنفسي.', options: null },
    ],
  },
];

const attendanceByClass = {
  '3A': [
    { studentId: 1, name: 'أحمد محمد', status: 'present' },
    { studentId: 2, name: 'سارة علي', status: 'present' },
    { studentId: 7, name: 'محمد طارق', status: 'absent' },
    { studentId: 8, name: 'ندى وليد', status: 'late' },
  ],
};

const challenge = [
  {
    classCode: '1A',
    scores: { exam: 96, homework: 92, attendance: 95, fees: 90, cleanliness: 88, behavior: 94 },
    points: 920,
  },
  {
    classCode: '2B',
    scores: { exam: 88, homework: 85, attendance: 90, fees: 82, cleanliness: 90, behavior: 88 },
    points: 870,
  },
  {
    classCode: '3A',
    scores: { exam: 80, homework: 78, attendance: 88, fees: 75, cleanliness: 85, behavior: 82 },
    points: 810,
  },
];

const notifications = [
  { id: 1, role: 'parent', text: 'تم تسجيل غياب أحمد اليوم.', createdAt: iso(-60 * 60 * 1000) },
  { id: 2, role: 'student', text: 'تم إضافة واجب جديد في الرياضيات.', createdAt: iso(-3 * 60 * 60 * 1000) },
  { id: 3, role: 'student', text: 'ظهرت نتيجة امتحان العلوم.', createdAt: iso(-DAY) },
  { id: 4, role: 'parent', text: 'تم إصدار فاتورة جديدة.', createdAt: iso(-DAY) },
  { id: 5, role: 'superadmin', text: 'مدرسة جديدة انضمت إلى المنصة: مدارس الرواد.', createdAt: iso(-2 * DAY) },
  { id: 6, role: 'schooladmin', text: 'أ. منى سعيد متأخرة في تسليم درجات الرياضيات.', createdAt: iso(-2 * DAY) },
];

const children = students.filter((s) => s.id === 1 || s.id === 6);

const messages = [
  {
    id: 1,
    sender: 'school',
    text: 'مرحبًا، نود تذكيركم بموعد اجتماع أولياء الأمور الخميس القادم.',
    autoReply: false,
    createdAt: iso(-DAY),
  },
];

const coach = [
  { id: 1, sender: 'coach', text: 'أهلاً أحمد 👋', createdAt: iso(-2 * 60 * 60 * 1000) },
  { id: 2, sender: 'coach', text: 'عندك واجب رياضيات مستحق اليوم.', createdAt: iso(-2 * 60 * 60 * 1000) },
];

function overview() {
  const last = revenueTrend[revenueTrend.length - 1].amount;
  const previous = revenueTrend[revenueTrend.length - 2].amount;
  return {
    schools: schools.length,
    students: schools.reduce((sum, s) => sum + s.studentsCount, 0),
    activeSubscriptions: schools.filter((s) => s.status === 'active').length,
    expiringSoon: schools.filter((s) => s.expiresOn <= dateOnly(90)).length,
    revenueTrend,
    revenueChangePct: Math.round(((last - previous) / previous) * 1000) / 10,
    planMix: ['basic', 'pro'].map((plan) => ({ plan, count: schools.filter((s) => s.plan === plan).length })),
    complaints,
  };
}

// The starting state for one role when the app runs without the API.
export function demoSnapshot(role) {
  const base = { notifications: notifications.filter((n) => n.role === role) };
  switch (role) {
    case 'superadmin':
      return { ...base, schools, overview: overview() };
    case 'schooladmin':
      return {
        ...base,
        students,
        teachers,
        classes,
        report: {
          days: [1, 2, 3, 4, 5].map((offset) => {
            const date = new Date(Date.now() - (5 - offset) * 86400000);
            return {
              date: date.toISOString().slice(0, 10),
              label: new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(date),
              percentage: 88 + ((offset * 7) % 9),
            };
          }),
        },
      };
    case 'teacher':
      return {
        ...base,
        classes,
        students,
        homework,
        exams,
        challenge,
        timetable: timetable.filter((l) => l.teacherName === 'أ. منى سعيد'),
        attendance: { classCode: '3A', records: attendanceByClass['3A'] },
      };
    case 'student':
      return {
        ...base,
        student: students[0],
        homework,
        exams,
        results: [],
        challenge,
        timetable: timetable.filter((l) => l.classCode === '3A'),
        coach,
      };
    case 'parent':
      return { ...base, children, homework, messages };
    default:
      return base;
  }
}

export { classes as demoClasses, students as demoStudents, attendanceByClass as demoAttendance };
