import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, api } from './client.js';
import { demoAttendance, demoSnapshot, demoStudents } from '../data/demo-data.js';

const DAY = 24 * 60 * 60 * 1000;
const today = () => new Date().toISOString().slice(0, 10);

// Everything one role needs, fetched in parallel from the API.
async function loadRole(role) {
  const notifications = api.get('/notifications').then((r) => r.notifications);

  switch (role) {
    case 'superadmin': {
      const [schools, overview] = await Promise.all([api.get('/schools'), api.get('/overview')]);
      return { schools: schools.schools, overview, notifications: await notifications };
    }
    case 'schooladmin': {
      const [students, teachers, classes, report] = await Promise.all([
        api.get('/students'),
        api.get('/teachers'),
        api.get('/classes'),
        api.get('/reports/attendance'),
      ]);
      return {
        students: students.students,
        teachers: teachers.teachers,
        classes: classes.classes,
        report,
        notifications: await notifications,
      };
    }
    case 'teacher': {
      const [classes, students, homework, exams, challenge, timetable] = await Promise.all([
        api.get('/classes'),
        api.get('/students'),
        api.get('/homework'),
        api.get('/exams'),
        api.get('/challenge'),
        api.get('/timetable'),
      ]);
      const classCode = timetable.lessons[0]?.classCode ?? classes.classes[0];
      const attendance = await api.get(`/attendance?class=${encodeURIComponent(classCode)}`);
      return {
        classes: classes.classes,
        students: students.students,
        homework: homework.homework,
        exams: exams.exams,
        challenge: challenge.classes,
        timetable: timetable.lessons,
        attendance: { classCode, records: attendance.records },
        notifications: await notifications,
      };
    }
    case 'student': {
      const [me, homework, exams, results, challenge, timetable, coach] = await Promise.all([
        api.get('/me/student'),
        api.get('/homework'),
        api.get('/exams'),
        api.get('/results'),
        api.get('/challenge'),
        api.get('/timetable'),
        api.get('/coach/messages'),
      ]);
      return {
        student: me.student,
        homework: homework.homework,
        exams: exams.exams,
        results: results.results,
        challenge: challenge.classes,
        timetable: timetable.lessons,
        coach: coach.messages,
        notifications: await notifications,
      };
    }
    case 'parent': {
      const [children, homework, messages] = await Promise.all([
        api.get('/parent/children'),
        api.get('/homework'),
        api.get('/messages'),
      ]);
      return {
        children: children.children,
        homework: homework.homework,
        messages: messages.messages,
        notifications: await notifications,
      };
    }
    default:
      return { notifications: await notifications };
  }
}

// Scripted coach replies for the offline preview (the server owns the real
// rules).
function offlineCoachReply(text) {
  if (text.includes('واجب') || text.includes('تمارين')) {
    return 'الواجب عن حل المعادلات من الدرجة الأولى. جرّب تبدأ بعزل المتغير x في الطرف الأيمن، وقولّي وصلت لإيه.';
  }
  if (text.includes('خطة') || text.includes('مراجعة') || text.includes('مذاكرة')) {
    return 'رائع! هنبدأ بمراجعة سريعة لدرس المعادلات، وبعدها تمرين قصير على القسمة الطويلة. جاهز؟';
  }
  return 'فهمت! هرتبلك خطة مذاكرة بسيطة على أساس كده. تحب نبدأ بمراجعة سريعة للدرس الأخير؟';
}

// Loads the signed-in role's data and exposes the writes the screens need.
// When the API cannot be reached the hook falls back to the bundled demo
// data and applies writes in memory only.
export function usePlatform(session, onSessionExpired) {
  const role = session?.user?.role ?? null;
  const demo = Boolean(session?.demo);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(role));
  const [offline, setOffline] = useState(demo);
  const [error, setError] = useState(null);

  const expiredRef = useRef(onSessionExpired);
  expiredRef.current = onSessionExpired;

  const load = useCallback(async () => {
    if (!role) return;
    if (demo) {
      setData(demoSnapshot(role));
      setOffline(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const snapshot = await loadRole(role);
      setData(snapshot);
      setOffline(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        expiredRef.current?.();
        return;
      }
      if (err instanceof ApiError && err.isOffline) {
        setData(demoSnapshot(role));
        setOffline(true);
      } else {
        setError(err);
      }
    } finally {
      setLoading(false);
    }
  }, [role, demo]);

  useEffect(() => {
    load();
  }, [load]);

  const patch = (updater) => setData((prev) => (prev ? updater(prev) : prev));

  const actions = {
    refresh: load,

    async addSchool(form) {
      if (offline) {
        const school = {
          id: Date.now(),
          name: form.name,
          studentsCount: Number(form.studentsCount) || 0,
          plan: form.plan,
          status: 'active',
          expiresOn: new Date(Date.now() + 365 * DAY).toISOString().slice(0, 10),
        };
        patch((d) => ({ ...d, schools: [...d.schools, school] }));
        return school;
      }
      const { school } = await api.post('/schools', form);
      patch((d) => ({ ...d, schools: [...d.schools, school] }));
      return school;
    },

    async importStudents(rows) {
      if (offline) {
        const added = rows.map((row, index) => ({
          id: Date.now() + index,
          name: row.name,
          classCode: row.classCode,
          attendance: 0,
          average: 0,
          feesStatus: 'paid',
          feesDue: 0,
        }));
        patch((d) => ({ ...d, students: [...d.students, ...added] }));
        return added.length;
      }
      const result = await api.post('/students/import', { students: rows });
      patch((d) => ({ ...d, students: result.students }));
      return result.imported;
    },

    async createHomework(form) {
      if (offline) {
        const offsets = { today: 0, tomorrow: 1, 'next-week': 7 };
        const item = {
          id: Date.now(),
          subject: form.subject,
          title: form.title,
          classCode: form.classCode,
          dueOn: new Date(Date.now() + (offsets[form.dueIn] ?? 0) * DAY).toISOString().slice(0, 10),
        };
        patch((d) => ({ ...d, homework: [item, ...d.homework] }));
        return item;
      }
      const { homework } = await api.post('/homework', form);
      patch((d) => ({ ...d, homework: [homework, ...d.homework] }));
      return homework;
    },

    async createExam(form) {
      if (offline) {
        const exam = {
          id: Date.now(),
          title: form.title,
          subject: form.subject,
          classCode: form.classCode,
          durationMinutes: Number(form.durationMinutes),
          scheduledAt: form.scheduledAt,
          questionCount: 0,
          questions: [],
        };
        patch((d) => ({ ...d, exams: [exam, ...d.exams] }));
        return exam;
      }
      const { exam } = await api.post('/exams', form);
      patch((d) => ({ ...d, exams: [exam, ...d.exams] }));
      return exam;
    },

    // Fetches one exam with its questions (the answer key stays on the server
    // for students).
    async loadExam(examId) {
      if (offline) {
        const exam = data?.exams.find((e) => e.id === Number(examId)) ?? null;
        return exam;
      }
      const { exam } = await api.get(`/exams/${examId}`);
      return exam;
    },

    async submitExam(examId, answers) {
      if (offline) {
        const exam = data?.exams.find((e) => e.id === Number(examId));
        const questions = exam?.questions ?? [];
        let correct = 0;
        let gradable = 0;
        let pending = 0;
        for (const q of questions) {
          const given = answers[q.id];
          if (q.type === 'mc') {
            gradable += 1;
            if (Number(given) === q.correctIndex) correct += 1;
          } else if (q.type === 'tf') {
            gradable += 1;
            if (given !== undefined && Boolean(given) === Boolean(q.correctBool)) correct += 1;
          } else if (q.type === 'essay') {
            pending += 1;
          }
        }
        const percentage = gradable ? Math.round((correct / gradable) * 100) : 0;
        const result = {
          id: Date.now(),
          examId: Number(examId),
          examTitle: exam?.title ?? '',
          correct,
          total: gradable,
          pending,
          percentage,
          passed: percentage >= 50,
          createdAt: new Date().toISOString(),
        };
        patch((d) => ({ ...d, results: [result, ...d.results] }));
        return result;
      }
      const { result } = await api.post(`/exams/${examId}/submissions`, { answers });
      patch((d) => ({ ...d, results: [result, ...d.results] }));
      return result;
    },

    async loadAttendance(classCode) {
      if (offline) {
        const records = demoStudents
          .filter((s) => s.classCode === classCode)
          .map((s) => {
            const marked = (demoAttendance[classCode] ?? []).find((r) => r.studentId === s.id);
            return { studentId: s.id, name: s.name, status: marked ? marked.status : null };
          });
        patch((d) => ({ ...d, attendance: { classCode, records } }));
        return records;
      }
      const result = await api.get(`/attendance?class=${encodeURIComponent(classCode)}`);
      patch((d) => ({ ...d, attendance: { classCode, records: result.records } }));
      return result.records;
    },

    async markAttendance(studentId, status) {
      if (!offline) {
        const { record } = await api.patch(`/attendance/${studentId}`, { status });
        patch((d) => ({
          ...d,
          attendance: {
            ...d.attendance,
            records: d.attendance.records.map((r) =>
              r.studentId === record.studentId ? { ...r, status: record.status } : r
            ),
          },
        }));
        return record;
      }
      patch((d) => ({
        ...d,
        attendance: {
          ...d.attendance,
          records: d.attendance.records.map((r) => (r.studentId === studentId ? { ...r, status } : r)),
        },
      }));
      return { studentId, status };
    },

    async evaluateClass(classCode, ratings) {
      if (offline) {
        const cleanliness = ratings.cleanliness * 20;
        const behavior = ratings.behavior * 20;
        let entry = null;
        patch((d) => ({
          ...d,
          challenge: d.challenge.map((c) => {
            if (c.classCode !== classCode) return c;
            const scores = { ...c.scores, cleanliness, behavior };
            const values = Object.values(scores);
            entry = {
              ...c,
              scores,
              points: Math.floor(values.reduce((a, b) => a + b, 0) / values.length) * 10,
            };
            return entry;
          }),
        }));
        return entry;
      }
      const { entry } = await api.post(`/challenge/${classCode}/evaluation`, ratings);
      patch((d) => ({ ...d, challenge: d.challenge.map((c) => (c.classCode === classCode ? entry : c)) }));
      return entry;
    },

    async sendCoachMessage(text) {
      if (offline) {
        const now = new Date().toISOString();
        const message = { id: Date.now(), sender: 'user', text, createdAt: now };
        const reply = { id: Date.now() + 1, sender: 'coach', text: offlineCoachReply(text), createdAt: now };
        patch((d) => ({ ...d, coach: [...d.coach, message, reply] }));
        return { message, reply };
      }
      const result = await api.post('/coach/messages', { text });
      patch((d) => ({ ...d, coach: [...d.coach, result.message, result.reply] }));
      return result;
    },

    async sendSchoolMessage(text) {
      if (offline) {
        const now = new Date().toISOString();
        const message = { id: Date.now(), sender: 'parent', text, autoReply: false, createdAt: now };
        const reply = {
          id: Date.now() + 1,
          sender: 'school',
          text: 'شكرًا لتواصلكم، سيتم الرد خلال يوم عمل.',
          autoReply: true,
          createdAt: now,
        };
        patch((d) => ({ ...d, messages: [...d.messages, message, reply] }));
        return { message, reply };
      }
      const result = await api.post('/messages', { text });
      patch((d) => ({ ...d, messages: [...d.messages, result.message, result.reply] }));
      return result;
    },
  };

  return { data, loading, offline, error, actions, reload: load, today };
}
