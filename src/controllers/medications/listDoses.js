// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { DOSE_COLUMNS } from '../../services/scheduleService.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/medications/doses?date=2026-12-05  (Patient or caregiver)
// A dose appears once it falls due, since the reminder job creates it then
export async function listDoses(req, res) {
  // day.start is Lagos midnight on the chosen day (default today)
  const { rows } = await query(
    `SELECT ${DOSE_COLUMNS}
     FROM medication_doses d
     JOIN medications m ON m.id = d.medication_id
     CROSS JOIN (
       SELECT COALESCE($2::date, (now() AT TIME ZONE 'Africa/Lagos')::date)::timestamp
              AT TIME ZONE 'Africa/Lagos' AS start
     ) AS day
     WHERE d.user_id = $1
       AND d.scheduled_for >= day.start
       AND d.scheduled_for < day.start + interval '1 day'
     ORDER BY d.scheduled_for, m.name`,
    [req.user.id, req.query.date ?? null],
  );

  sendSuccess(res, { data: { doses: rows } });
}
