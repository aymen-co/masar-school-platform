// End-to-end API tests against a real server on an ephemeral port, backed by
// an in-memory SQLite database. Run with: npm test

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const { openDatabase } = await import('../db/connection.js');
const { seed } = await import('../db/seed.js');
const { createApp } = await import('../app.js');
const { DEMO_PASSWORD } = await import('../db/seed-data.js');

let server;
let base;
let db;
const tokens = {};

before(async () => {
  db = openDatabase(':memory:');
  seed(db);
  const app = createApp(db);
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api`;

  for (const role of ['superadmin', 'schooladmin', 'teacher', 'student', 'parent']) {
    const res = await api('/auth/login', {
      method: 'POST',
      body: { email: `${role}@masar.demo`, password: DEMO_PASSWORD },
    });
    assert.equal(res.status, 200, `login for ${role}`);
    tokens[role] = res.body.token;
  }
});

after(() => {
  server.close();
  db.close();
});

async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}

test('health check responds ok', async () => {
  const { status, body } = await api('/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
});

test('login rejects a wrong password and an unknown email', async () => {
  const wrong = await api('/auth/login', {
    method: 'POST',
    body: { email: 'superadmin@masar.demo', password: 'not-the-password' },
  });
  assert.equal(wrong.status, 401);

  const unknown = await api('/auth/login', {
    method: 'POST',
    body: { email: 'nobody@masar.demo', password: 'whatever-1' },
  });
  assert.equal(unknown.status, 401);
});

test('login validates the email format', async () => {
  const { status, body } = await api('/auth/login', {
    method: 'POST',
    body: { email: 'not-an-email', password: 'whatever-1' },
  });
  assert.equal(status, 400);
  assert.equal(body.error, 'validation_failed');
});

test('protected routes require a token', async () => {
  const { status } = await api('/schools');
  assert.equal(status, 401);

  const badToken = await api('/schools', { token: 'nonsense' });
  assert.equal(badToken.status, 401);
});

test('the session endpoint returns the signed-in user', async () => {
  const { status, body } = await api('/auth/me', { token: tokens.teacher });
  assert.equal(status, 200);
  assert.equal(body.user.role, 'teacher');
  assert.equal(body.user.email, 'teacher@masar.demo');
  assert.ok(!('password_hash' in body.user));
});

test('roles are enforced: a student cannot read the platform schools', async () => {
  const { status } = await api('/schools', { token: tokens.student });
  assert.equal(status, 403);
});

test('the platform admin sees the seeded schools and overview', async () => {
  const schools = await api('/schools', { token: tokens.superadmin });
  assert.equal(schools.status, 200);
  assert.equal(schools.body.schools.length, 4);
  assert.equal(schools.body.schools[0].name, 'مدرسة النور الدولية');

  const overview = await api('/overview', { token: tokens.superadmin });
  assert.equal(overview.status, 200);
  assert.equal(overview.body.schools, 4);
  assert.equal(overview.body.students, 640 + 310 + 890 + 150);
  assert.equal(overview.body.revenueTrend.at(-1).amount, 134);
  assert.equal(overview.body.planMix.find((p) => p.plan === 'pro').count, 2);
});

test('adding a school validates the input and then stores it', async () => {
  const invalid = await api('/schools', {
    method: 'POST',
    token: tokens.superadmin,
    body: { name: 'م', studentsCount: -5, plan: 'gold' },
  });
  assert.equal(invalid.status, 400);
  assert.ok(invalid.body.details.name);
  assert.ok(invalid.body.details.studentsCount);
  assert.ok(invalid.body.details.plan);

  const created = await api('/schools', {
    method: 'POST',
    token: tokens.superadmin,
    body: { name: 'مدرسة الشروق', studentsCount: 120, plan: 'basic' },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.school.status, 'active');

  const after = await api('/schools', { token: tokens.superadmin });
  assert.equal(after.body.schools.length, 5);
});

test('school staff can read students and teachers, parents cannot', async () => {
  const students = await api('/students?class=3A', { token: tokens.schooladmin });
  assert.equal(students.status, 200);
  assert.equal(students.body.students.length, 4);
  assert.ok(students.body.students.every((s) => s.classCode === '3A'));

  const teachers = await api('/teachers', { token: tokens.schooladmin });
  assert.equal(teachers.body.teachers.length, 3);

  const forbidden = await api('/students', { token: tokens.parent });
  assert.equal(forbidden.status, 403);
});

test('a teacher creates homework and the student sees it for their class', async () => {
  const invalid = await api('/homework', {
    method: 'POST',
    token: tokens.teacher,
    body: { title: '', subject: 'رياضيات', classCode: '3A', dueIn: 'today' },
  });
  assert.equal(invalid.status, 400);
  assert.ok(invalid.body.details.title);

  const created = await api('/homework', {
    method: 'POST',
    token: tokens.teacher,
    body: { title: 'مراجعة الوحدة الخامسة', subject: 'رياضيات', classCode: '3A', dueIn: 'tomorrow' },
  });
  assert.equal(created.status, 201);
  assert.match(created.body.homework.dueOn, /^\d{4}-\d{2}-\d{2}$/);

  const studentView = await api('/homework', { token: tokens.student });
  assert.equal(studentView.status, 200);
  assert.ok(studentView.body.homework.some((h) => h.title === 'مراجعة الوحدة الخامسة'));
  assert.ok(studentView.body.homework.every((h) => h.classCode === '3A'));

  const forbidden = await api('/homework', {
    method: 'POST',
    token: tokens.student,
    body: { title: 'واجب من الطالب', subject: 'رياضيات', classCode: '3A', dueIn: 'today' },
  });
  assert.equal(forbidden.status, 403);
});

test('an exam question list hides the answer key from students', async () => {
  const list = await api('/exams', { token: tokens.student });
  assert.equal(list.status, 200);
  assert.equal(list.body.exams.length, 1);
  assert.equal(list.body.exams[0].questionCount, 5);
  assert.equal(list.body.exams[0].questions, undefined);

  const examId = list.body.exams[0].id;
  const exam = await api(`/exams/${examId}`, { token: tokens.student });
  assert.equal(exam.status, 200);
  assert.equal(exam.body.exam.questions.length, 5);
  assert.ok(exam.body.exam.questions.every((q) => q.correctIndex === undefined && q.correctBool === undefined));

  const teacherView = await api(`/exams/${examId}`, { token: tokens.teacher });
  assert.equal(teacherView.body.exam.questions[0].correctIndex, 1);
});

test('submitting an exam grades multiple choice and true/false on the server', async () => {
  const list = await api('/exams', { token: tokens.student });
  const examId = list.body.exams[0].id;
  const exam = await api(`/exams/${examId}`, { token: tokens.student });
  const [q1, q2, q3] = exam.body.exam.questions;

  const submitted = await api(`/exams/${examId}/submissions`, {
    method: 'POST',
    token: tokens.student,
    body: { answers: { [q1.id]: 1, [q2.id]: true, [q3.id]: 0 } },
  });
  assert.equal(submitted.status, 201);
  assert.equal(submitted.body.result.correct, 2);
  assert.equal(submitted.body.result.total, 3);
  assert.equal(submitted.body.result.pending, 1);
  assert.equal(submitted.body.result.percentage, 67);
  assert.equal(submitted.body.result.passed, true);

  const results = await api('/results', { token: tokens.student });
  assert.equal(results.body.results.length, 1);
  assert.equal(results.body.results[0].percentage, 67);
});

test('attendance lists the class and stores a marked status', async () => {
  const register = await api('/attendance?class=3A', { token: tokens.teacher });
  assert.equal(register.status, 200);
  assert.equal(register.body.records.length, 4);
  const present = register.body.records.find((r) => r.status === 'present');
  assert.ok(present);

  const marked = await api(`/attendance/${present.studentId}`, {
    method: 'PATCH',
    token: tokens.teacher,
    body: { status: 'late' },
  });
  assert.equal(marked.status, 200);
  assert.equal(marked.body.record.status, 'late');

  const again = await api('/attendance?class=3A', { token: tokens.teacher });
  assert.equal(again.body.records.find((r) => r.studentId === present.studentId).status, 'late');

  const invalid = await api(`/attendance/${present.studentId}`, {
    method: 'PATCH',
    token: tokens.teacher,
    body: { status: 'sleeping' },
  });
  assert.equal(invalid.status, 400);

  const missingClass = await api('/attendance', { token: tokens.teacher });
  assert.equal(missingClass.status, 400);
});

test('the weekly challenge total is derived from the six scores', async () => {
  const { status, body } = await api('/challenge', { token: tokens.student });
  assert.equal(status, 200);
  const threeA = body.classes.find((c) => c.classCode === '3A');
  assert.equal(threeA.points, 810);

  const evaluated = await api('/challenge/3A/evaluation', {
    method: 'POST',
    token: tokens.teacher,
    body: { cleanliness: 5, behavior: 5 },
  });
  assert.equal(evaluated.status, 200);
  assert.equal(evaluated.body.entry.scores.cleanliness, 100);
  assert.equal(evaluated.body.entry.points, 860);
});

test('a parent only sees their own children', async () => {
  const { status, body } = await api('/parent/children', { token: tokens.parent });
  assert.equal(status, 200);
  assert.equal(body.children.length, 2);
  assert.deepEqual(body.children.map((c) => c.name).sort(), ['أحمد محمد', 'لينا محمد'].sort());

  const forbidden = await api('/parent/children', { token: tokens.student });
  assert.equal(forbidden.status, 403);
});

test('the school thread stores the message and a scripted acknowledgement', async () => {
  const before = await api('/messages', { token: tokens.parent });
  const sent = await api('/messages', {
    method: 'POST',
    token: tokens.parent,
    body: { text: 'متى موعد اجتماع أولياء الأمور؟' },
  });
  assert.equal(sent.status, 201);
  assert.equal(sent.body.message.sender, 'parent');
  assert.equal(sent.body.reply.autoReply, true);

  const after = await api('/messages', { token: tokens.parent });
  assert.equal(after.body.messages.length, before.body.messages.length + 2);
});

test('the coach answers with a scripted reply and stores the exchange', async () => {
  const sent = await api('/coach/messages', {
    method: 'POST',
    token: tokens.student,
    body: { text: 'ساعدني في الواجب' },
  });
  assert.equal(sent.status, 201);
  assert.equal(sent.body.message.sender, 'user');
  assert.equal(sent.body.reply.sender, 'coach');
  assert.match(sent.body.reply.text, /الواجب/);

  const list = await api('/coach/messages', { token: tokens.student });
  assert.ok(list.body.messages.length >= 4);
});

test('notifications are scoped to the role', async () => {
  const { status, body } = await api('/notifications', { token: tokens.parent });
  assert.equal(status, 200);
  assert.ok(body.notifications.length >= 2);
  assert.ok(body.notifications.every((n) => typeof n.createdAt === 'string'));
});

test('the teacher timetable only contains that teacher lessons', async () => {
  const { status, body } = await api('/timetable', { token: tokens.teacher });
  assert.equal(status, 200);
  assert.equal(body.lessons.length, 4);
  assert.ok(body.lessons.every((l) => l.teacherName === 'أ. منى سعيد'));
});

test('the student dashboard record belongs to the signed-in student', async () => {
  const { status, body } = await api('/me/student', { token: tokens.student });
  assert.equal(status, 200);
  assert.equal(body.student.name, 'أحمد محمد');
  assert.equal(body.student.classCode, '3A');
});

test('the attendance report summarises the recent registers', async () => {
  const { status, body } = await api('/reports/attendance', { token: tokens.schooladmin });
  assert.equal(status, 200);
  assert.equal(body.days.length, 5);
  assert.ok(body.days.every((day) => day.percentage >= 0 && day.percentage <= 100));
  assert.ok(body.days.every((day) => typeof day.label === 'string' && day.label.length > 0));

  const forbidden = await api('/reports/attendance', { token: tokens.student });
  assert.equal(forbidden.status, 403);
});

test('bulk import validates rows and inserts students', async () => {
  const invalid = await api('/students/import', {
    method: 'POST',
    token: tokens.schooladmin,
    body: { students: [{ name: 'طالب جديد', classCode: '9Z' }] },
  });
  assert.equal(invalid.status, 400);

  const created = await api('/students/import', {
    method: 'POST',
    token: tokens.schooladmin,
    body: {
      students: [
        { name: 'طالب مستورد', classCode: '2B' },
        { name: 'طالبة مستوردة', classCode: '1A' },
      ],
    },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.imported, 2);
  assert.ok(created.body.students.some((s) => s.name === 'طالب مستورد'));
});
