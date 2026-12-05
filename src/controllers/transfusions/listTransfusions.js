// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { TRANSFUSION_COLUMNS } from '../../services/medicalHistoryService.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/transfusions?page=1&limit=20  (Patient or caregiver)
// The user's transfusions, newest first. Same pattern as listAdmissions.js.
export async function listTransfusions(req, res) {
  const { page, limit, offset } = getPagination(req.query);

  const [list, count] = await Promise.all([
    query(
      `SELECT ${TRANSFUSION_COLUMNS} FROM transfusions
       WHERE user_id = $1
       ORDER BY transfused_on DESC, created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset],
    ),
    query('SELECT count(*) AS total FROM transfusions WHERE user_id = $1', [req.user.id]),
  ]);

  sendSuccess(res, {
    data: { transfusions: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
  });
}
