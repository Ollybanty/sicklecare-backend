// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { ADMISSION_COLUMNS } from '../../services/medicalHistoryService.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/admissions?page=1&limit=20  (Patient or caregiver)
// The user's admissions, newest first.
export async function listAdmissions(req, res) {
  const { page, limit, offset } = getPagination(req.query);

  // One page of rows and the total, run together. created_at breaks ties so pages stay stable.
  const [list, count] = await Promise.all([
    query(
      `SELECT ${ADMISSION_COLUMNS} FROM admissions
       WHERE user_id = $1
       ORDER BY admitted_on DESC, created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset],
    ),
    query('SELECT count(*) AS total FROM admissions WHERE user_id = $1', [req.user.id]),
  ]);

  sendSuccess(res, {
    data: { admissions: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
  });
}
