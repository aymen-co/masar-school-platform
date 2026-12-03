import bcrypt from 'bcryptjs';
import { signToken } from '../middleware/auth.js';
import { validateEmail } from '../middleware/validate.js';

function toUser(row) {
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const emailError = validateEmail(email);
  if (emailError) {
    return res.status(400).json({ error: 'validation_failed', details: { email: emailError } });
  }
  if (typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'validation_failed', details: { password: 'Password is required.' } });
  }

  const db = req.app.locals.db;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
  // Compare against a dummy hash when the email is unknown so both paths cost
  // the same amount of time.
  const hash = user ? user.password_hash : '$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidin';
  const matches = await bcrypt.compare(password, hash);
  if (!user || !matches) return res.status(401).json({ error: 'invalid_credentials' });

  res.json({ token: signToken(user), user: toUser(user) });
}

// GET /api/auth/me
export function me(req, res) {
  const db = req.app.locals.db;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'not_found' });
  res.json({ user: toUser(user) });
}
