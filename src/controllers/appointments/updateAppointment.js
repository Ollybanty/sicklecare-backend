// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// PATCH /api/v1/appointments/:id
// Access: Patient or caregiver
//
// Task: Edit one of the user's appointment records. Only the fields sent change.
//
// Rules:
//   - Build the SET list only from fields that were sent, with numbered params ($1, $2 ...).
//     Never put body values into the SQL text itself.
//   - UPDATE appointments SET ... WHERE id = $n AND user_id = $m RETURNING *. updated_at is set
//     by a trigger.
//   - No fields sent: 400 NOTHING_TO_UPDATE.
//   - Only the user's own rows: WHERE id = $1 AND user_id = $2 (req.user.id). No row: 404
//     APPOINTMENT_NOT_FOUND, never 403, so nobody learns another user's ids exist.
//   - If scheduled_at changes, set reminder_sent_at back to NULL so the new time gets a reminder.
//
// Tables: appointments
// Spec: proposal feature 10
export async function updateAppointment(req, res) {
  return notImplemented(res);
}
