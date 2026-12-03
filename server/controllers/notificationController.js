// GET /api/notifications - the signed-in role's notification feed.
export function listNotifications(req, res) {
  const db = req.app.locals.db;
  const rows = db
    .prepare('SELECT * FROM notifications WHERE role = ? ORDER BY created_at DESC')
    .all(req.user.role);
  res.json({
    notifications: rows.map((n) => ({ id: n.id, text: n.text, createdAt: n.created_at })),
  });
}
