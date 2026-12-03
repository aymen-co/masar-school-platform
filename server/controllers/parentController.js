// GET /api/parent/children - the children linked to the signed-in parent.
export function listChildren(req, res) {
  const db = req.app.locals.db;
  const rows = db
    .prepare(
      `SELECT s.* FROM students s
       JOIN parent_students ps ON ps.student_id = s.id
       WHERE ps.parent_user_id = ?
       ORDER BY s.name`
    )
    .all(req.user.id);

  res.json({
    children: rows.map((s) => ({
      id: s.id,
      name: s.name,
      classCode: s.class_code,
      attendance: s.attendance,
      average: s.average,
      feesStatus: s.fees_status,
      feesDue: s.fees_due,
    })),
  });
}
