// Small display helpers shared by the pages.

const DAY = 24 * 60 * 60 * 1000;

function startOfDay(value) {
  const d = new Date(value);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// "اليوم" / "غدًا" / "الأسبوع القادم" / a date, from a YYYY-MM-DD value.
export function dueLabel(dueOn) {
  const days = Math.round((startOfDay(dueOn) - startOfDay(new Date())) / DAY);
  if (days <= 0) return 'اليوم';
  if (days === 1) return 'غدًا';
  if (days <= 7) return 'الأسبوع القادم';
  return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(new Date(dueOn));
}

export function homeworkStatus(dueOn) {
  const days = Math.round((startOfDay(dueOn) - startOfDay(new Date())) / DAY);
  return days <= 0 ? 'due' : 'upcoming';
}

// "غدًا 10:00" for an exam slot.
export function scheduleLabel(value) {
  const date = new Date(value);
  const days = Math.round((startOfDay(date) - startOfDay(new Date())) / DAY);
  const time = new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
  if (days === 0) return `اليوم ${time}`;
  if (days === 1) return `غدًا ${time}`;
  const day = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(date);
  return `${day} ${time}`;
}

export function relativeTime(value) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 60) return `منذ ${minutes} دقيقة`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `منذ ${hours} ساعة`;
  if (hours < 48) return 'أمس';
  return `منذ ${Math.round(hours / 24)} يوم`;
}

export const FEE_LABEL = { paid: 'مسدد', late: 'متأخر' };
export const PLAN_LABEL = { basic: 'الباقة الأساسية', pro: 'الباقة الاحترافية' };
export const SCHOOL_STATUS_LABEL = { active: 'نشطة', inactive: 'غير نشطة' };
export const DELIVERY_LABEL = { on_time: 'منتظم', late: 'متأخر في التسليم' };
export const ATTENDANCE_LABEL = { present: 'حاضر', late: 'متأخر', absent: 'غائب' };
export const COMPLAINT_LABEL = { open: 'مفتوحة', resolved: 'تم الحل' };
