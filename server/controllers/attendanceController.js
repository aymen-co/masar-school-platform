import { firstError, validateClassCode, validateEnum } from '../middleware/validate.js';

const today = () => new Date().toISOString().slice(0, 10);

// GET /api/attendance?class=3A - today's register for one class. Students
// that have not been marked yet come back with status null.
export function listAttendance(req, res) {
  const db = req.app.locals.db;
  const { class: classCode } = req.query;
  const details = firstError({ class: classCode ? validateClassCode(classCode) : 'Class is required.' });
  if (details) return res.status(400).json({ error: 'validation_failed', details });

  const rows = db
    .prepare(
      `SELECT s.id AS student_id, s.name, a.status
       FROM students s
       LEFT JOIN attendance a ON a.student_id = s.id AND a.marked_on = ?
       WHERE s.class_code = ?
       ORDER BY s.name`
    )
    .all(today(), classCode);

  res.json({
    date: today(),
    records: rows.map((r) => ({ studentId: r.student_id, name: r.name, status: r.status ?? null })),
  });
}

// PATCH /api/attendance/:studentId
export function markAttendance(req, res) {
  const db = req.app.locals.db;
  const studentId = Number(req.params.studentId);
  if (!Number.isInteger(studentId)) {
    return res.status(400).json({ error: 'validation_failed', details: { studentId: 'Invalid student id.' } });
  }
  const details = firstError({
    status: validateEnum(req.body?.status, { field: 'status', values: ['present', 'late', 'absent'] }),
  });
  if (details) return res.status(400).json({ error: 'validation_failed', details });

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  if (!student) return res.status(404).json({ error: 'not_found' });

  const date = today();
  db.prepare(
    `INSERT INTO attendance (student_id, marked_on, status, marked_by) VALUES (?, ?, ?, ?)
     ON CONFLICT (student_id, marked_on) DO UPDATE SET status = excluded.status, marked_by = excluded.marked_by`
  ).run(studentId, date, req.body.status, req.user.id);

  res.json({ record: { studentId, name: student.name, status: req.body.status, date } });
}
