// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { APPOINTMENT_COLUMNS, APPOINTMENT_FIELDS } from '../../services/scheduleService.js';
import { buildInsert } from '../../utils/sql.js';
import { sendSuccess } from '../../utils/respond.js';

// POST /api/v1/appointments  (Patient or caregiver)
export async function createAppointment(req, res) {
  const { columns, placeholders, values } = buildInsert(APPOINTMENT_FIELDS, req.body, 2);

  const { rows } = await query(
    `INSERT INTO appointments (user_id, ${columns})
     VALUES ($1, ${placeholders})
     RETURNING ${APPOINTMENT_COLUMNS}`,
    [req.user.id, ...values],
  );

  sendSuccess(res, { status: 201, data: { appointment: rows[0] }, message: 'Appointment saved' });
}
