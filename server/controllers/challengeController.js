import { firstError, validateInteger } from '../middleware/validate.js';

// The weekly class challenge scores six areas out of 100; the class total is
// the mean of the six, in tens of points.
function toEntry(row) {
  const scores = {
    exam: row.exam,
    homework: row.homework,
    attendance: row.attendance,
    fees: row.fees,
    cleanliness: row.cleanliness,
    behavior: row.behavior,
  };
  const values = Object.values(scores);
  const points = Math.floor(values.reduce((a, b) => a + b, 0) / values.length) * 10;
  return { classCode: row.class_code, scores, points };
}

// GET /api/challenge
export function listChallenge(req, res) {
  const db = req.app.locals.db;
  const rows = db.prepare('SELECT * FROM challenge_scores ORDER BY class_code').all();
  res.json({ classes: rows.map(toEntry) });
}

// POST /api/challenge/:classCode/evaluation - the teacher rates cleanliness
// and behaviour from 1 to 5; each rating is stored as a 0-100 score.
export function evaluateClass(req, res) {
  const db = req.app.locals.db;
  const { classCode } = req.params;
  const { cleanliness, behavior } = req.body ?? {};
  const details = firstError({
    cleanliness: validateInteger(cleanliness, { field: 'cleanliness', min: 1, max: 5 }),
    behavior: validateInteger(behavior, { field: 'behavior', min: 1, max: 5 }),
  });
  if (details) return res.status(400).json({ error: 'validation_failed', details });

  const existing = db.prepare('SELECT * FROM challenge_scores WHERE class_code = ?').get(classCode);
  if (!existing) return res.status(404).json({ error: 'not_found' });

  db.prepare('UPDATE challenge_scores SET cleanliness = ?, behavior = ? WHERE class_code = ?').run(
    Number(cleanliness) * 20,
    Number(behavior) * 20,
    classCode
  );
  const row = db.prepare('SELECT * FROM challenge_scores WHERE class_code = ?').get(classCode);
  res.json({ entry: toEntry(row) });
}
