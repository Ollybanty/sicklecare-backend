// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { APPOINTMENT_COLUMNS } from '../../services/scheduleService.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

const FILTERS = {
  true: { where: 'AND scheduled_at >= now()', order: 'scheduled_at ASC' },
  false: { where: 'AND scheduled_at < now()', order: 'scheduled_at DESC' },
  all: { where: '', order: 'scheduled_at DESC' },
};

// GET /api/v1/appointments?upcoming=true&page=1&limit=20  (Patient or caregiver)
export async function listAppointments(req, res) {
  const { page, limit, offset } = getPagination(req.query);
  const { where, order } = FILTERS[req.query.upcoming ?? 'all'];

  const [list, count] = await Promise.all([
    query(
      `SELECT ${APPOINTMENT_COLUMNS} FROM appointments
       WHERE user_id = $1 ${where}
       ORDER BY ${order}, created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset],
    ),
    query(`SELECT count(*) AS total FROM appointments WHERE user_id = $1 ${where}`, [req.user.id]),
  ]);

  sendSuccess(res, {
    data: { appointments: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
  });
}
