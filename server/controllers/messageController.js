import { validateText } from '../middleware/validate.js';

// The school side of this thread is a scripted acknowledgement: no staff
// account is wired up in this repo (see README).
const ACKNOWLEDGEMENT = 'شكرًا لتواصلكم، سيتم الرد خلال يوم عمل.';

function toMessage(row) {
  return {
    id: row.id,
    sender: row.sender,
    text: row.text,
    autoReply: Boolean(row.auto_reply),
    createdAt: row.created_at,
  };
}

// GET /api/messages - the signed-in parent's thread with the school.
export function listMessages(req, res) {
  const db = req.app.locals.db;
  const rows = db
    .prepare('SELECT * FROM school_messages WHERE parent_user_id = ? ORDER BY id')
    .all(req.user.id);
  res.json({ messages: rows.map(toMessage) });
}

// POST /api/messages
export function sendMessage(req, res) {
  const db = req.app.locals.db;
  const error = validateText(req.body?.text, { field: 'Message', min: 1, max: 1000 });
  if (error) return res.status(400).json({ error: 'validation_failed', details: { text: error } });

  const text = req.body.text.trim();
  const info = db
    .prepare('INSERT INTO school_messages (parent_user_id, sender, text, auto_reply, created_at) VALUES (?, ?, ?, 0, ?)')
    .run(req.user.id, 'parent', text, new Date().toISOString());

  const replyInfo = db
    .prepare('INSERT INTO school_messages (parent_user_id, sender, text, auto_reply, created_at) VALUES (?, ?, ?, 1, ?)')
    .run(req.user.id, 'school', ACKNOWLEDGEMENT, new Date().toISOString());

  res.status(201).json({
    message: toMessage(db.prepare('SELECT * FROM school_messages WHERE id = ?').get(Number(info.lastInsertRowid))),
    reply: toMessage(db.prepare('SELECT * FROM school_messages WHERE id = ?').get(Number(replyInfo.lastInsertRowid))),
  });
}
