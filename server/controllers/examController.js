import {
  firstError,
  validateClassCode,
  validateDateTime,
  validateInteger,
  validateText,
} from '../middleware/validate.js';

function toExamSummary(row) {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    classCode: row.class_code,
    durationMinutes: row.duration_minutes,
    scheduledAt: row.scheduled_at,
    questionCount: row.question_count ?? 0,
  };
}

function toQuestion(row, { withAnswers }) {
  const question = {
    id: row.id,
    type: row.type,
    text: row.text,
    options: row.options ? JSON.parse(row.options) : null,
  };
  if (withAnswers) {
    question.correctIndex = row.correct_index;
    question.correctBool = row.correct_bool === null ? null : Boolean(row.correct_bool);
  }
  return question;
}

function examWithQuestions(db, examId, { withAnswers }) {
  const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(examId);
  if (!exam) return null;
  const questions = db
    .prepare('SELECT * FROM questions WHERE exam_id = ? ORDER BY sort_order, id')
    .all(examId)
    .map((q) => toQuestion(q, { withAnswers }));
  return { ...toExamSummary(exam), questions, questionCount: questions.length };
}

// GET /api/exams
export function listExams(req, res) {
  const db = req.app.locals.db;
  const select = `SELECT e.*, (SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.id) AS question_count
                  FROM exams e`;
  let rows;
  if (req.user.role === 'student') {
    const student = db.prepare('SELECT class_code FROM students WHERE user_id = ?').get(req.user.id);
    rows = student
      ? db.prepare(`${select} WHERE e.class_code = ? ORDER BY e.scheduled_at`).all(student.class_code)
      : [];
  } else {
    rows = db.prepare(`${select} ORDER BY e.scheduled_at`).all();
  }
  res.json({ exams: rows.map(toExamSummary) });
}

// GET /api/exams/:id
export function getExam(req, res) {
  const db = req.app.locals.db;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'validation_failed', details: { id: 'Invalid exam id.' } });

  const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(id);
  if (!exam) return res.status(404).json({ error: 'not_found' });

  if (req.user.role === 'student') {
    const student = db.prepare('SELECT class_code FROM students WHERE user_id = ?').get(req.user.id);
    if (!student || student.class_code !== exam.class_code) return res.status(403).json({ error: 'forbidden' });
    // Students never receive the answer key.
    return res.json({ exam: examWithQuestions(db, id, { withAnswers: false }) });
  }

  res.json({ exam: examWithQuestions(db, id, { withAnswers: true }) });
}

// POST /api/exams
export function createExam(req, res) {
  const { title, subject, classCode, durationMinutes, scheduledAt, questions } = req.body ?? {};
  const details = firstError({
    title: validateText(title, { field: 'Title', min: 3, max: 200 }),
    subject: validateText(subject, { field: 'Subject', min: 2, max: 60 }),
    classCode: validateClassCode(classCode),
    durationMinutes: validateInteger(durationMinutes, { field: 'durationMinutes', min: 1, max: 240 }),
    scheduledAt: validateDateTime(scheduledAt, { field: 'scheduledAt' }),
  });
  if (details) return res.status(400).json({ error: 'validation_failed', details });
  if (questions !== undefined && !Array.isArray(questions)) {
    return res.status(400).json({ error: 'validation_failed', details: { questions: 'Questions must be an array.' } });
  }

  const db = req.app.locals.db;
  const classExists = db.prepare('SELECT 1 FROM classes WHERE code = ?').get(classCode);
  if (!classExists) {
    return res.status(400).json({ error: 'validation_failed', details: { classCode: 'Unknown class.' } });
  }

  db.exec('BEGIN');
  let examId;
  try {
    const info = db
      .prepare(
        `INSERT INTO exams (title, subject, class_code, duration_minutes, scheduled_at, created_by)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(title.trim(), subject.trim(), classCode, Number(durationMinutes), scheduledAt, req.user.id);
    examId = Number(info.lastInsertRowid);

    if (Array.isArray(questions) && questions.length) {
      const insertQuestion = db.prepare(
        `INSERT INTO questions (exam_id, type, text, options, correct_index, correct_bool, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );
      questions.forEach((q, index) => {
        insertQuestion.run(
          examId,
          q.type,
          String(q.text ?? ''),
          q.options ? JSON.stringify(q.options) : null,
          Number.isInteger(q.correctIndex) ? q.correctIndex : null,
          typeof q.correctBool === 'boolean' ? (q.correctBool ? 1 : 0) : null,
          index
        );
      });
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  res.status(201).json({ exam: examWithQuestions(db, examId, { withAnswers: true }) });
}

// POST /api/exams/:id/submissions - the student submits answers; the server
// grades the multiple-choice and true/false questions.
export function submitExam(req, res) {
  const db = req.app.locals.db;
  const examId = Number(req.params.id);
  if (!Number.isInteger(examId)) {
    return res.status(400).json({ error: 'validation_failed', details: { id: 'Invalid exam id.' } });
  }
  const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(examId);
  if (!exam) return res.status(404).json({ error: 'not_found' });

  const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(req.user.id);
  if (!student || student.class_code !== exam.class_code) return res.status(403).json({ error: 'forbidden' });

  const { answers } = req.body ?? {};
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return res.status(400).json({ error: 'validation_failed', details: { answers: 'Answers must be an object keyed by question id.' } });
  }

  const questions = db.prepare('SELECT * FROM questions WHERE exam_id = ? ORDER BY sort_order, id').all(examId);
  if (!questions.length) {
    return res.status(409).json({ error: 'exam_has_no_questions' });
  }

  let correct = 0;
  let gradable = 0;
  let pending = 0;
  for (const q of questions) {
    const given = answers[String(q.id)];
    if (q.type === 'mc') {
      gradable += 1;
      if (Number(given) === q.correct_index) correct += 1;
    } else if (q.type === 'tf') {
      gradable += 1;
      if (given !== undefined && Boolean(given) === Boolean(q.correct_bool)) correct += 1;
    } else if (q.type === 'essay') {
      pending += 1;
    }
  }
  const percentage = gradable ? Math.round((correct / gradable) * 100) : 0;
  const passed = percentage >= 50;

  db.exec('BEGIN');
  let submissionId;
  try {
    const info = db
      .prepare(
        `INSERT INTO submissions (exam_id, student_id, correct_count, gradable_count, pending_count, percentage, passed)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(examId, student.id, correct, gradable, pending, percentage, passed ? 1 : 0);
    submissionId = Number(info.lastInsertRowid);

    const insertAnswer = db.prepare(
      'INSERT INTO submission_answers (submission_id, question_id, answer) VALUES (?, ?, ?)'
    );
    for (const q of questions) {
      const given = answers[String(q.id)];
      if (given === undefined) continue;
      insertAnswer.run(submissionId, q.id, JSON.stringify(given));
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  res.status(201).json({
    result: {
      id: submissionId,
      examId,
      examTitle: exam.title,
      correct,
      total: gradable,
      pending,
      percentage,
      passed,
      createdAt: new Date().toISOString(),
    },
  });
}

// GET /api/results - the signed-in student's own results.
export function listResults(req, res) {
  const db = req.app.locals.db;
  const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
  if (!student) return res.json({ results: [] });
  const rows = db
    .prepare(
      `SELECT s.*, e.title AS exam_title FROM submissions s
       JOIN exams e ON e.id = s.exam_id
       WHERE s.student_id = ? ORDER BY s.id DESC`
    )
    .all(student.id);
  res.json({
    results: rows.map((r) => ({
      id: r.id,
      examId: r.exam_id,
      examTitle: r.exam_title,
      correct: r.correct_count,
      total: r.gradable_count,
      pending: r.pending_count,
      percentage: r.percentage,
      passed: Boolean(r.passed),
      createdAt: r.created_at,
    })),
  });
}
