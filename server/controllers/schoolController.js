import { firstError, validateEnum, validateInteger, validateName } from '../middleware/validate.js';

function toSchool(row) {
  return {
    id: row.id,
    name: row.name,
    studentsCount: row.students_count,
    plan: row.plan,
    status: row.status,
    expiresOn: row.expires_on,
  };
}

// GET /api/schools
export function listSchools(req, res) {
  const db = req.app.locals.db;
  const schools = db.prepare('SELECT * FROM schools ORDER BY id').all().map(toSchool);
  res.json({ schools });
}

// POST /api/schools
export function createSchool(req, res) {
  const { name, studentsCount = 0, plan = 'basic' } = req.body ?? {};
  const details = firstError({
    name: validateName(name, 120),
    studentsCount: validateInteger(studentsCount, { field: 'studentsCount', min: 0, max: 100000 }),
    plan: validateEnum(plan, { field: 'plan', values: ['basic', 'pro'] }),
  });
  if (details) return res.status(400).json({ error: 'validation_failed', details });

  const db = req.app.locals.db;
  const expiresOn = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const info = db
    .prepare('INSERT INTO schools (name, students_count, plan, status, expires_on) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), Number(studentsCount), plan, 'active', expiresOn);
  const school = db.prepare('SELECT * FROM schools WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json({ school: toSchool(school) });
}

// GET /api/overview - figures for the platform-admin dashboard.
export function overview(req, res) {
  const db = req.app.locals.db;
  const schools = db.prepare('SELECT * FROM schools').all();
  const revenue = db.prepare('SELECT label, amount FROM revenue_months ORDER BY sort_order').all();
  const complaints = db
    .prepare('SELECT id, school_name, subject, status FROM complaints ORDER BY id')
    .all()
    .map((c) => ({ id: c.id, school: c.school_name, subject: c.subject, status: c.status }));

  const last = revenue.length ? revenue[revenue.length - 1].amount : 0;
  const previous = revenue.length > 1 ? revenue[revenue.length - 2].amount : 0;
  const revenueChangePct = previous ? Math.round(((last - previous) / previous) * 1000) / 10 : null;

  const horizon = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const planMix = ['basic', 'pro'].map((plan) => ({
    plan,
    count: schools.filter((s) => s.plan === plan).length,
  }));

  res.json({
    schools: schools.length,
    students: schools.reduce((sum, s) => sum + s.students_count, 0),
    activeSubscriptions: schools.filter((s) => s.status === 'active').length,
    expiringSoon: schools.filter((s) => s.expires_on <= horizon).length,
    revenueTrend: revenue.map((r) => ({ month: r.label, amount: r.amount })),
    revenueChangePct,
    planMix,
    complaints,
  });
}
