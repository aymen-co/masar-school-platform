// GET /api/reports/attendance - attendance percentage for the most recent
// days that have a register, oldest first.
export function attendanceReport(req, res) {
  const db = req.app.locals.db;
  const rows = db
    .prepare(
      `SELECT marked_on AS date,
              COUNT(*) AS total,
              SUM(CASE WHEN status IN ('present', 'late') THEN 1 ELSE 0 END) AS attending
       FROM attendance
       GROUP BY marked_on
       ORDER BY marked_on DESC
       LIMIT 5`
    )
    .all();

  const days = rows
    .reverse()
    .map((row) => ({
      date: row.date,
      label: new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(new Date(`${row.date}T00:00:00`)),
      percentage: row.total ? Math.round((row.attending / row.total) * 100) : 0,
    }));

  res.json({ days });
}
