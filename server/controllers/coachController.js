import { validateText } from '../middleware/validate.js';

// A small rule-based responder. No external AI model is called: replies are
// canned study prompts chosen by keyword.
const REPLIES = [
  {
    match: ['واجب', 'تمارين'],
    text: 'الواجب عن حل المعادلات من الدرجة الأولى. جرّب تبدأ بعزل المتغير x في الطرف الأيمن، وقولّي وصلت لإيه.',
  },
  {
    match: ['خطة', 'مراجعة', 'مذاكرة'],
    text: 'رائع! هنبدأ بمراجعة سريعة لدرس المعادلات، وبعدها تمرين قصير على القسمة الطويلة. جاهز؟',
  },
  {
    match: ['امتحان', 'نتيجة'],
    text: 'شوف صفحة الامتحانات، هتلاقي نتيجتك وتفاصيل الإجابات هناك.',
  },
];

const FALLBACK = 'فهمت! هرتبلك خطة مذاكرة بسيطة على أساس كده. تحب نبدأ بمراجعة سريعة للدرس الأخير؟';

function replyFor(text) {
  const found = REPLIES.find((r) => r.match.some((word) => text.includes(word)));
  return found ? found.text : FALLBACK;
}

function toMessage(row) {
  return { id: row.id, sender: row.sender, text: row.text, createdAt: row.created_at };
}

// GET /api/coach/messages
export function listMessages(req, res) {
  const db = req.app.locals.db;
  const rows = db.prepare('SELECT * FROM coach_messages WHERE user_id = ? ORDER BY id').all(req.user.id);
  res.json({ messages: rows.map(toMessage) });
}

// POST /api/coach/messages
export function sendMessage(req, res) {
  const db = req.app.locals.db;
  const error = validateText(req.body?.text, { field: 'Message', min: 1, max: 1000 });
  if (error) return res.status(400).json({ error: 'validation_failed', details: { text: error } });

  const text = req.body.text.trim();
  const insert = db.prepare('INSERT INTO coach_messages (user_id, sender, text, created_at) VALUES (?, ?, ?, ?)');
  const info = insert.run(req.user.id, 'user', text, new Date().toISOString());
  const replyInfo = insert.run(req.user.id, 'coach', replyFor(text), new Date().toISOString());

  res.status(201).json({
    message: toMessage(db.prepare('SELECT * FROM coach_messages WHERE id = ?').get(Number(info.lastInsertRowid))),
    reply: toMessage(db.prepare('SELECT * FROM coach_messages WHERE id = ?').get(Number(replyInfo.lastInsertRowid))),
  });
}
