// Demo data used to fill an empty database. It is placeholder content for the
// demo, not real school records. Dates that the interface shows as "today" or
// "tomorrow" are computed from the moment the seed runs.

const DAY = 24 * 60 * 60 * 1000;

export const DEMO_PASSWORD = 'masar1234';

function iso(offsetMs = 0) {
  return new Date(Date.now() + offsetMs).toISOString();
}

function dateOnly(offsetDays = 0) {
  return new Date(Date.now() + offsetDays * DAY).toISOString().slice(0, 10);
}

export const demoUsers = [
  { key: 'superadmin', name: 'عمر الجندي', email: 'superadmin@masar.demo', role: 'superadmin' },
  { key: 'schooladmin', name: 'أ. ريهام مصطفى', email: 'schooladmin@masar.demo', role: 'schooladmin' },
  { key: 'teacher', name: 'أ. منى سعيد', email: 'teacher@masar.demo', role: 'teacher' },
  { key: 'student', name: 'أحمد محمد', email: 'student@masar.demo', role: 'student' },
  { key: 'parent', name: 'محمد أحمد', email: 'parent@masar.demo', role: 'parent' },
];

export const demoClasses = ['1A', '2B', '3A'];

export const demoSchools = [
  { name: 'مدرسة النور الدولية', studentsCount: 640, plan: 'pro', status: 'active', expiresOn: '2026-08-01' },
  { name: 'أكاديمية المستقبل', studentsCount: 310, plan: 'basic', status: 'active', expiresOn: '2026-01-15' },
  { name: 'مدارس الرواد', studentsCount: 890, plan: 'pro', status: 'active', expiresOn: '2027-02-20' },
  { name: 'مدرسة الأمل الأهلية', studentsCount: 150, plan: 'basic', status: 'inactive', expiresOn: '2025-11-01' },
];

export const demoRevenue = [
  { label: 'أبريل', amount: 82 },
  { label: 'مايو', amount: 91 },
  { label: 'يونيو', amount: 88 },
  { label: 'يوليو', amount: 104 },
  { label: 'أغسطس', amount: 121 },
  { label: 'سبتمبر', amount: 134 },
];

export const demoComplaints = [
  { schoolName: 'مدرسة الأمل الأهلية', subject: 'تأخر في الدعم الفني', status: 'open' },
  { schoolName: 'أكاديمية المستقبل', subject: 'استفسار عن الفوترة', status: 'resolved' },
];

export const demoTeachers = [
  { key: 'mona', name: 'أ. منى سعيد', subject: 'رياضيات', deliveryStatus: 'late', userKey: 'teacher' },
  { key: 'karim', name: 'أ. كريم عادل', subject: 'علوم', deliveryStatus: 'on_time' },
  { key: 'heba', name: 'أ. هبة فتحي', subject: 'لغة عربية', deliveryStatus: 'on_time' },
];

export const demoStudents = [
  { key: 'ahmed', name: 'أحمد محمد', classCode: '3A', attendance: 94, average: 87, feesStatus: 'late', feesDue: 1500, userKey: 'student' },
  { key: 'sara', name: 'سارة علي', classCode: '3A', attendance: 88, average: 92, feesStatus: 'late', feesDue: 1200 },
  { key: 'youssef', name: 'يوسف حسن', classCode: '2B', attendance: 76, average: 65, feesStatus: 'paid', feesDue: 0 },
  { key: 'mariam', name: 'مريم خالد', classCode: '1A', attendance: 99, average: 95, feesStatus: 'paid', feesDue: 0 },
  { key: 'ali', name: 'علي إبراهيم', classCode: '2B', attendance: 81, average: 71, feesStatus: 'late', feesDue: 900 },
  { key: 'lina', name: 'لينا محمد', classCode: '1A', attendance: 98, average: 91, feesStatus: 'paid', feesDue: 0 },
  { key: 'tarek', name: 'محمد طارق', classCode: '3A', attendance: 91, average: 79, feesStatus: 'paid', feesDue: 0 },
  { key: 'nada', name: 'ندى وليد', classCode: '3A', attendance: 89, average: 84, feesStatus: 'paid', feesDue: 0 },
];

// The parent demo account follows two children.
export const demoParentChildren = [
  { parentKey: 'parent', studentKey: 'ahmed' },
  { parentKey: 'parent', studentKey: 'lina' },
];

export const demoTimetable = [
  { teacherKey: 'mona', classCode: '3A', subject: 'رياضيات', startsAt: '08:00' },
  { teacherKey: 'mona', classCode: '2B', subject: 'رياضيات', startsAt: '10:00' },
  { teacherKey: 'mona', classCode: '1A', subject: 'رياضيات', startsAt: '12:00' },
  { teacherKey: 'mona', classCode: '3A', subject: 'مراجعة', startsAt: '13:30' },
  { teacherKey: 'karim', classCode: '3A', subject: 'علوم', startsAt: '10:00' },
  { teacherKey: 'heba', classCode: '3A', subject: 'لغة عربية', startsAt: '12:00' },
];

export const demoHomework = [
  { subject: 'رياضيات', title: 'تمارين المعادلات - الوحدة 4', classCode: '3A', dueOn: dateOnly(0) },
  { subject: 'علوم', title: 'تقرير عن الدورة الدموية', classCode: '3A', dueOn: dateOnly(1) },
];

export const demoExam = {
  title: 'امتحان العلوم - الفصل الثالث',
  subject: 'علوم',
  classCode: '3A',
  durationMinutes: 10,
  scheduledAt: new Date(Date.now() + DAY).toISOString(),
  questions: [
    {
      type: 'mc',
      text: 'ما هو عضو الجسم المسؤول عن ضخ الدم؟',
      options: ['الرئة', 'القلب', 'الكبد', 'المعدة'],
      correctIndex: 1,
    },
    { type: 'tf', text: 'الشرايين تحمل الدم من القلب إلى الجسم.', correctBool: true },
    { type: 'mc', text: 'كم عدد حجرات القلب؟', options: ['اثنان', 'ثلاثة', 'أربعة', 'خمسة'], correctIndex: 2 },
    { type: 'fill', text: 'اسم العالم مكتشف الدورة الدموية هو ______.' },
    { type: 'essay', text: 'اشرح بإيجاز وظيفة الرئتين في الجهاز التنفسي.' },
  ],
};

export const demoAttendance = [
  { studentKey: 'ahmed', status: 'present' },
  { studentKey: 'sara', status: 'present' },
  { studentKey: 'tarek', status: 'absent' },
  { studentKey: 'nada', status: 'late' },
];

export const demoChallenge = [
  { classCode: '1A', exam: 96, homework: 92, attendance: 95, fees: 90, cleanliness: 88, behavior: 94 },
  { classCode: '2B', exam: 88, homework: 85, attendance: 90, fees: 82, cleanliness: 90, behavior: 88 },
  { classCode: '3A', exam: 80, homework: 78, attendance: 88, fees: 75, cleanliness: 85, behavior: 82 },
];

export const demoNotifications = [
  { role: 'parent', text: 'تم تسجيل غياب أحمد اليوم.', createdAt: iso(-60 * 60 * 1000) },
  { role: 'student', text: 'تم إضافة واجب جديد في الرياضيات.', createdAt: iso(-3 * 60 * 60 * 1000) },
  { role: 'student', text: 'ظهرت نتيجة امتحان العلوم.', createdAt: iso(-1 * DAY) },
  { role: 'parent', text: 'تم إصدار فاتورة جديدة.', createdAt: iso(-1 * DAY) },
  { role: 'superadmin', text: 'مدرسة جديدة انضمت إلى المنصة: مدارس الرواد.', createdAt: iso(-2 * DAY) },
  { role: 'schooladmin', text: 'أ. منى سعيد متأخرة في تسليم درجات الرياضيات.', createdAt: iso(-2 * DAY) },
];

export const demoCoachMessages = [
  { sender: 'coach', text: 'أهلاً أحمد 👋' },
  { sender: 'coach', text: 'عندك واجب رياضيات مستحق اليوم.' },
];

export const demoSchoolMessages = [
  { sender: 'school', text: 'مرحبًا، نود تذكيركم بموعد اجتماع أولياء الأمور الخميس القادم.' },
];
