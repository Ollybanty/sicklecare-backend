// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/crisis-risk/history?page=1&limit=20  (Patient or caregiver)
export async function listRiskChecks(req, res) {
  const { page, limit, offset } = getPagination(req.query);

  const [list, count] = await Promise.all([
    query(
      `SELECT id, score, level, factors, weather, contact_alerted, created_at
       FROM risk_checks
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset],
    ),
    query('SELECT count(*) AS total FROM risk_checks WHERE user_id = $1', [req.user.id]),
  ]);

  sendSuccess(res, {
    data: { risk_checks: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
  });
}
