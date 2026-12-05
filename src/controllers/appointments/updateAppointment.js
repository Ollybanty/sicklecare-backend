// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { APPOINTMENT_COLUMNS, APPOINTMENT_FIELDS } from '../../services/scheduleService.js';
import { AppError } from '../../utils/AppError.js';
import { buildSet } from '../../utils/sql.js';
import { sendSuccess } from '../../utils/respond.js';

// PATCH /api/v1/appointments/:id  (Patient or caregiver)
export async function updateAppointment(req, res) {
  const { setClause, values } = buildSet(APPOINTMENT_FIELDS, req.body);
  if (!setClause) {
    throw new AppError(400, 'NOTHING_TO_UPDATE', 'Send at least one field to change');
  }

  // A new time needs its own reminder
  const resetReminder = req.body.scheduled_at !== undefined ? ', reminder_sent_at = NULL' : '';

  values.push(req.params.id, req.user.id);
  const { rows } = await query(
    `UPDATE appointments SET ${setClause}${resetReminder}
     WHERE id = $${values.length - 1} AND user_id = $${values.length}
     RETURNING ${APPOINTMENT_COLUMNS}`,
    values,
  );

  if (!rows[0]) throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
  sendSuccess(res, { data: { appointment: rows[0] }, message: 'Appointment updated' });
}
