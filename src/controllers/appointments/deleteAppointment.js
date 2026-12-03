// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// DELETE /api/v1/appointments/:id
// Access: Patient or caregiver
//
// Task: Delete one of the user's appointment records.
//
// Rules:
//   - DELETE FROM appointments WHERE id = $1 AND user_id = $2. rowCount 0 means 404
//     APPOINTMENT_NOT_FOUND.
//   - Return 200 with a message, e.g. { message: "Deleted" }.
//
// Tables: appointments
// Spec: proposal feature 10
export async function deleteAppointment(req, res) {
  return notImplemented(res);
}
