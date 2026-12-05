// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// DELETE /api/v1/appointments/:id  (Patient or caregiver)
export async function deleteAppointment(req, res) {
  const { rowCount } = await query('DELETE FROM appointments WHERE id = $1 AND user_id = $2', [
    req.params.id,
    req.user.id,
  ]);

  if (rowCount === 0) throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
  sendSuccess(res, { message: 'Appointment deleted' });
}
