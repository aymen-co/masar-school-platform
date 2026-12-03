import { firstError, validateClassCode, validateName } from '../middleware/validate.js';

function toStudent(row) {
  return {
    id: row.id,
    name: row.name,
    classCode: row.class_code,
    attendance: row.attendance,
    average: row.average,
    feesStatus: row.fees_status,
    feesDue: row.fees_due,
  };
}

function toTeacher(row) {
  return {
    id: row.id,
    name: row.name,
    subject: row.subject,
    deliveryStatus: row.delivery_status,
  };
}

function currentStudent(db, userId) {
  return db.prepare('SELECT * FROM students WHERE user_id = ?').get(userId);
}

// GET /api/classes
export function listClasses(req, res) {
  const db = req.app.locals.db;
  res.json({ classes: db.prepare('SELECT code FROM classes ORDER BY code').all().map((r) => r.code) });
}

// GET /api/students?class=3A
export function listStudents(req, res) {
  const db = req.app.locals.db;
  const { class: classCode } = req.query;
  if (classCode) {
    const error = validateClassCode(classCode);
    if (error) return res.status(400).json({ error: 'validation_failed', details: { class: error } });
  }
  const rows = classCode
    ? db.prepare('SELECT * FROM students WHERE class_code = ? ORDER BY name').all(classCode)
    : db.prepare('SELECT * FROM students ORDER BY class_code, name').all();
  res.json({ students: rows.map(toStudent) });
}

// POST /api/students/import - bulk insert from a parsed CSV upload.
export function importStudents(req, res) {
  const { students } = req.body ?? {};
  if (!Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ error: 'validation_failed', details: { students: 'Send at least one row.' } });
  }
  if (students.length > 200) {
    return res
      .status(400)
      .json({ error: 'validation_failed', details: { students: 'Import at most 200 rows at a time.' } });
  }

  const db = req.app.locals.db;
  const classes = new Set(db.prepare('SELECT code FROM classes').all().map((r) => r.code));
  const errors = {};
  students.forEach((row, index) => {
    const nameError = validateName(row?.name, 100);
    if (nameError) errors[`row ${index + 1}`] = `Name: ${nameError}`;
    else if (!classes.has(row.classCode)) errors[`row ${index + 1}`] = `Unknown class code: ${row.classCode}`;
  });
  if (Object.keys(errors).length) return res.status(400).json({ error: 'validation_failed', details: errors });

  const insert = db.prepare(
    `INSERT INTO students (name, class_code, attendance, average, fees_status, fees_due)
     VALUES (?, ?, 0, 0, 'paid', 0)`
  );
  db.exec('BEGIN');
  try {
    for (const row of students) insert.run(row.name.trim(), row.classCode);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  res.status(201).json({ imported: students.length, students: db.prepare('SELECT * FROM students ORDER BY class_code, name').all().map(toStudent) });
}

// GET /api/teachers
export function listTeachers(req, res) {
  const db = req.app.locals.db;
  res.json({ teachers: db.prepare('SELECT * FROM teachers ORDER BY id').all().map(toTeacher) });
}

// GET /api/timetable - the teacher's own lessons, or the student's class.
export function listTimetable(req, res) {
  const db = req.app.locals.db;
  const base = `SELECT t.*, te.name AS teacher_name FROM timetable t
                LEFT JOIN teachers te ON te.id = t.teacher_id`;

  if (req.user.role === 'teacher') {
    const teacher = db.prepare('SELECT id FROM teachers WHERE user_id = ?').get(req.user.id);
    if (!teacher) return res.json({ lessons: [] });
    const rows = db.prepare(`${base} WHERE t.teacher_id = ? ORDER BY t.sort_order`).all(teacher.id);
    return res.json({ lessons: rows.map(toLesson) });
  }

  if (req.user.role === 'student') {
    const student = currentStudent(db, req.user.id);
    if (!student) return res.json({ lessons: [] });
    const rows = db.prepare(`${base} WHERE t.class_code = ? ORDER BY t.starts_at`).all(student.class_code);
    return res.json({ lessons: rows.map(toLesson) });
  }

  const rows = db.prepare(`${base} ORDER BY t.class_code, t.starts_at`).all();
  res.json({ lessons: rows.map(toLesson) });
}

function toLesson(row) {
  return {
    id: row.id,
    classCode: row.class_code,
    subject: row.subject,
    startsAt: row.starts_at,
    teacherName: row.teacher_name ?? null,
  };
}

// GET /api/me/student - the signed-in student's own record.
export function myStudent(req, res) {
  const db = req.app.locals.db;
  const student = currentStudent(db, req.user.id);
  if (!student) return res.status(404).json({ error: 'not_found' });
  res.json({ student: toStudent(student) });
}
