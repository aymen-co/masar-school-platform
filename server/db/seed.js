import bcrypt from 'bcryptjs';
import {
  DEMO_PASSWORD,
  demoAttendance,
  demoChallenge,
  demoClasses,
  demoCoachMessages,
  demoComplaints,
  demoExam,
  demoHomework,
  demoNotifications,
  demoParentChildren,
  demoSchoolMessages,
  demoSchools,
  demoStudents,
  demoTeachers,
  demoTimetable,
  demoUsers,
  demoRevenue,
} from './seed-data.js';

const today = () => new Date().toISOString().slice(0, 10);
const now = () => new Date().toISOString();

function isEmpty(db, table) {
  return db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n === 0;
}

// Fills an empty database with the demo school. Safe to call on every start:
// each block only runs when its table is still empty.
export function seed(db, { withDemoUsers = true } = {}) {
  if (isEmpty(db, 'classes')) {
    const insertClass = db.prepare('INSERT INTO classes (code) VALUES (?)');
    for (const code of demoClasses) insertClass.run(code);
  }

  if (isEmpty(db, 'schools')) {
    const insertSchool = db.prepare(
      'INSERT INTO schools (name, students_count, plan, status, expires_on) VALUES (?, ?, ?, ?, ?)'
    );
    for (const s of demoSchools) insertSchool.run(s.name, s.studentsCount, s.plan, s.status, s.expiresOn);

    const insertRevenue = db.prepare(
      'INSERT INTO revenue_months (label, amount, sort_order) VALUES (?, ?, ?)'
    );
    demoRevenue.forEach((m, i) => insertRevenue.run(m.label, m.amount, i));

    const insertComplaint = db.prepare(
      'INSERT INTO complaints (school_name, subject, status) VALUES (?, ?, ?)'
    );
    for (const c of demoComplaints) insertComplaint.run(c.schoolName, c.subject, c.status);
  }

  if (!withDemoUsers) return { seeded: false };

  const users = new Map();
  if (isEmpty(db, 'users')) {
    const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);
    const insertUser = db.prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    );
    for (const u of demoUsers) {
      const info = insertUser.run(u.name, u.email, passwordHash, u.role);
      users.set(u.key, Number(info.lastInsertRowid));
    }
  } else {
    for (const u of demoUsers) {
      const row = db.prepare('SELECT id FROM users WHERE email = ?').get(u.email);
      if (row) users.set(u.key, row.id);
    }
  }

  if (isEmpty(db, 'teachers')) {
    const insertTeacher = db.prepare(
      'INSERT INTO teachers (name, subject, delivery_status, user_id) VALUES (?, ?, ?, ?)'
    );
    for (const t of demoTeachers) {
      insertTeacher.run(t.name, t.subject, t.deliveryStatus, t.userKey ? users.get(t.userKey) ?? null : null);
    }
  }

  const students = new Map();
  if (isEmpty(db, 'students')) {
    const insertStudent = db.prepare(
      `INSERT INTO students (name, class_code, attendance, average, fees_status, fees_due, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    for (const s of demoStudents) {
      const info = insertStudent.run(
        s.name,
        s.classCode,
        s.attendance,
        s.average,
        s.feesStatus,
        s.feesDue,
        s.userKey ? users.get(s.userKey) ?? null : null
      );
      students.set(s.key, Number(info.lastInsertRowid));
    }
  } else {
    for (const s of demoStudents) {
      const row = db.prepare('SELECT id FROM students WHERE name = ?').get(s.name);
      if (row) students.set(s.key, row.id);
    }
  }

  if (isEmpty(db, 'parent_students')) {
    const insertLink = db.prepare(
      'INSERT INTO parent_students (parent_user_id, student_id) VALUES (?, ?)'
    );
    for (const link of demoParentChildren) {
      const parentId = users.get(link.parentKey);
      const studentId = students.get(link.studentKey);
      if (parentId && studentId) insertLink.run(parentId, studentId);
    }
  }

  if (isEmpty(db, 'timetable')) {
    const teacherIds = new Map(
      db.prepare('SELECT id, name FROM teachers').all().map((t) => [t.name, t.id])
    );
    const teacherKeyToName = new Map(demoTeachers.map((t) => [t.key, t.name]));
    const insertLesson = db.prepare(
      'INSERT INTO timetable (teacher_id, class_code, subject, starts_at, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    demoTimetable.forEach((l, i) => {
      const teacherId = teacherIds.get(teacherKeyToName.get(l.teacherKey)) ?? null;
      insertLesson.run(teacherId, l.classCode, l.subject, l.startsAt, i);
    });
  }

  if (isEmpty(db, 'homework')) {
    const insertHomework = db.prepare(
      'INSERT INTO homework (subject, title, class_code, due_on, created_by) VALUES (?, ?, ?, ?, ?)'
    );
    for (const h of demoHomework) {
      insertHomework.run(h.subject, h.title, h.classCode, h.dueOn, users.get('teacher') ?? null);
    }
  }

  if (isEmpty(db, 'exams')) {
    const info = db
      .prepare(
        `INSERT INTO exams (title, subject, class_code, duration_minutes, scheduled_at, created_by)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        demoExam.title,
        demoExam.subject,
        demoExam.classCode,
        demoExam.durationMinutes,
        demoExam.scheduledAt,
        users.get('teacher') ?? null
      );
    const examId = Number(info.lastInsertRowid);
    const insertQuestion = db.prepare(
      `INSERT INTO questions (exam_id, type, text, options, correct_index, correct_bool, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    demoExam.questions.forEach((q, i) => {
      insertQuestion.run(
        examId,
        q.type,
        q.text,
        q.options ? JSON.stringify(q.options) : null,
        q.correctIndex ?? null,
        q.correctBool === undefined ? null : q.correctBool ? 1 : 0,
        i
      );
    });
  }

  if (isEmpty(db, 'attendance')) {
    const insertAttendance = db.prepare(
      'INSERT OR IGNORE INTO attendance (student_id, marked_on, status, marked_by) VALUES (?, ?, ?, ?)'
    );
    for (const a of demoAttendance) {
      const studentId = students.get(a.studentKey);
      if (studentId) insertAttendance.run(studentId, today(), a.status, users.get('teacher') ?? null);
    }

    // Four earlier days so the weekly attendance report has something to show.
    const allStudents = db.prepare('SELECT id FROM students ORDER BY id').all();
    for (let back = 1; back <= 4; back += 1) {
      const date = new Date(Date.now() - back * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      for (const student of allStudents) {
        const status =
          (student.id + back) % 9 === 0 ? 'absent' : (student.id + back) % 5 === 0 ? 'late' : 'present';
        insertAttendance.run(student.id, date, status, users.get('teacher') ?? null);
      }
    }
  }

  if (isEmpty(db, 'challenge_scores')) {
    const insertScore = db.prepare(
      `INSERT INTO challenge_scores (class_code, exam, homework, attendance, fees, cleanliness, behavior)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    for (const c of demoChallenge) {
      insertScore.run(c.classCode, c.exam, c.homework, c.attendance, c.fees, c.cleanliness, c.behavior);
    }
  }

  if (isEmpty(db, 'notifications')) {
    const insertNotification = db.prepare(
      'INSERT INTO notifications (role, text, created_at) VALUES (?, ?, ?)'
    );
    for (const n of demoNotifications) insertNotification.run(n.role, n.text, n.createdAt);
  }

  if (isEmpty(db, 'coach_messages')) {
    const insertCoach = db.prepare(
      'INSERT INTO coach_messages (user_id, sender, text, created_at) VALUES (?, ?, ?, ?)'
    );
    const studentUserId = users.get('student');
    if (studentUserId) {
      for (const m of demoCoachMessages) insertCoach.run(studentUserId, m.sender, m.text, now());
    }
  }

  if (isEmpty(db, 'school_messages')) {
    const insertMessage = db.prepare(
      'INSERT INTO school_messages (parent_user_id, sender, text, auto_reply, created_at) VALUES (?, ?, ?, ?, ?)'
    );
    const parentUserId = users.get('parent');
    if (parentUserId) {
      for (const m of demoSchoolMessages) insertMessage.run(parentUserId, m.sender, m.text, 0, now());
    }
  }

  return { seeded: true };
}
