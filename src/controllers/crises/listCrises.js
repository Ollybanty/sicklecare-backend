// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { CRISIS_COLUMNS } from '../../services/trackingService.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/crises?page=1&limit=20  (Patient or caregiver)
// The user's crises, newest first
export async function listCrises(req, res) {
  const { page, limit, offset } = getPagination(req.query);

  const [list, count] = await Promise.all([
    query(
      `SELECT ${CRISIS_COLUMNS} FROM crises
       WHERE user_id = $1
       ORDER BY started_at DESC, created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset],
    ),
    query('SELECT count(*) AS total FROM crises WHERE user_id = $1', [req.user.id]),
  ]);

  sendSuccess(res, {
    data: { crises: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
  });
}
