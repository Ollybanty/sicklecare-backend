// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { SYMPTOM_LOG_COLUMNS } from '../../services/trackingService.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/symptoms?from=2026-11-01&to=2026-11-30&page=1&limit=20  (Patient or caregiver)
// The user's symptom logs, newest first. from and to are optional whole days in Lagos.
export async function listSymptomLogs(req, res) {
  const { from, to } = req.query;
  const { page, limit, offset } = getPagination(req.query);

  // A filter is added only when sent. Its $ number is params.length right after the push.
  const where = ['user_id = $1'];
  const params = [req.user.id];

  // From midnight in Lagos on the from day
  if (from) {
    params.push(from);
    where.push(`logged_at >= ($${params.length}::date::timestamp AT TIME ZONE 'Africa/Lagos')`);
  }
  // Up to midnight in Lagos after the to day
  if (to) {
    params.push(to);
    where.push(
      `logged_at < (($${params.length}::date + 1)::timestamp AT TIME ZONE 'Africa/Lagos')`,
    );
  }
  const whereSql = where.join(' AND ');

  // The count uses the same filters. LIMIT and OFFSET take the next two $ numbers.
  const n = params.length;
  const [list, count] = await Promise.all([
    query(
      `SELECT ${SYMPTOM_LOG_COLUMNS} FROM symptom_logs
       WHERE ${whereSql}
       ORDER BY logged_at DESC, created_at DESC
       LIMIT $${n + 1} OFFSET $${n + 2}`,
      [...params, limit, offset],
    ),
    query(`SELECT count(*) AS total FROM symptom_logs WHERE ${whereSql}`, params),
  ]);

  sendSuccess(res, {
    data: { symptom_logs: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
  });
}
