// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { MEDICATION_COLUMNS } from '../../services/scheduleService.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/medications?active=true&page=1&limit=20  (Patient or caregiver)
// ?active=true: switched on and not past the end date
export async function listMedications(req, res) {
  const { page, limit, offset } = getPagination(req.query);
  const activeOnly = req.query.active === 'true';

  const where = `user_id = $1${
    activeOnly
      ? ` AND is_active AND (end_date IS NULL OR end_date >= (now() AT TIME ZONE 'Africa/Lagos')::date)`
      : ''
  }`;

  const [list, count] = await Promise.all([
    query(
      `SELECT ${MEDICATION_COLUMNS} FROM medications
       WHERE ${where}
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset],
    ),
    query(`SELECT count(*) AS total FROM medications WHERE ${where}`, [req.user.id]),
  ]);

  sendSuccess(res, {
    data: { medications: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
  });
}
