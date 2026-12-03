import {
  firstError,
  validateClassCode,
  validateEnum,
  validateText,
} from '../middleware/validate.js';

const DAY = 24 * 60 * 60 * 1000;

function toHomework(row) {
  return {
    id: row.id,
    subject: row.subject,
    title: row.title,
    classCode: row.class_code,
    dueOn: row.due_on,
    createdAt: row.created_at,
  };
}

// GET /api/homework - scoped to what the signed-in role may see.
export function listHomework(req, res) {
  const db = req.app.locals.db;
  let rows;

  if (req.user.role === 'teacher' || req.user.role === 'schooladmin' || req.user.role === 'superadmin') {
    rows = db.prepare('SELECT * FROM homework ORDER BY due_on, id DESC').all();
  } else if (req.user.role === 'student') {
    const student = db.prepare('SELECT class_code FROM students WHERE user_id = ?').get(req.user.id);
    rows = student
      ? db.prepare('SELECT * FROM homework WHERE class_code = ? ORDER BY due_on, id DESC').all(student.class_code)
      : [];
  } else {
    rows = db
      .prepare(
        `SELECT DISTINCT h.* FROM homework h
         JOIN parent_students ps ON ps.parent_user_id = ?
         JOIN students s ON s.id = ps.student_id AND s.class_code = h.class_code
         ORDER BY h.due_on, h.id DESC`
      )
      .all(req.user.id);
  }

  res.json({ homework: rows.map(toHomework) });
}

// POST /api/homework
export function createHomework(req, res) {
  const { title, subject, classCode, dueIn = 'today' } = req.body ?? {};
  const details = firstError({
    title: validateText(title, { field: 'Title', min: 3, max: 200 }),
    subject: validateText(subject, { field: 'Subject', min: 2, max: 60 }),
    classCode: validateClassCode(classCode),
    dueIn: validateEnum(dueIn, { field: 'dueIn', values: ['today', 'tomorrow', 'next-week'] }),
  });
  if (details) return res.status(400).json({ error: 'validation_failed', details });

  const db = req.app.locals.db;
  const classExists = db.prepare('SELECT 1 FROM classes WHERE code = ?').get(classCode);
  if (!classExists) {
    return res.status(400).json({ error: 'validation_failed', details: { classCode: 'Unknown class.' } });
  }

  const offsetDays = dueIn === 'today' ? 0 : dueIn === 'tomorrow' ? 1 : 7;
  const dueOn = new Date(Date.now() + offsetDays * DAY).toISOString().slice(0, 10);
  const info = db
    .prepare('INSERT INTO homework (subject, title, class_code, due_on, created_by) VALUES (?, ?, ?, ?, ?)')
    .run(subject.trim(), title.trim(), classCode, dueOn, req.user.id);
  const row = db.prepare('SELECT * FROM homework WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json({ homework: toHomework(row) });
}
