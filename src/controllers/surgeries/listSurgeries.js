// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { SURGERY_COLUMNS } from '../../services/medicalHistoryService.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/surgeries?page=1&limit=20  (Patient or caregiver)
// The user's surgeries, newest first. Same pattern as listAdmissions.js.
export async function listSurgeries(req, res) {
  const { page, limit, offset } = getPagination(req.query);

  const [list, count] = await Promise.all([
    query(
      `SELECT ${SURGERY_COLUMNS} FROM surgeries
       WHERE user_id = $1
       ORDER BY surgery_date DESC, created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset],
    ),
    query('SELECT count(*) AS total FROM surgeries WHERE user_id = $1', [req.user.id]),
  ]);

  sendSuccess(res, {
    data: { surgeries: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
  });
}
