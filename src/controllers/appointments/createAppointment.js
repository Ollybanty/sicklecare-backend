// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/appointments
// Access: Patient or caregiver
//
// Task: Save a new appointment record for the user.
//
// Rules:
//   - Body: title, location, scheduled_at, notes. Required: title, scheduled_at.
//   - Add express-validator rules in src/validators/ and put them in the route before validate.
//   - INSERT INTO appointments (user_id, ...) VALUES ($1, ...) RETURNING *. user_id always comes
//     from req.user.id, never from the body.
//   - Return 201 with the new row.
//   - scheduled_at must be in the future.
//
// Tables: appointments
// Spec: proposal feature 10
export async function createAppointment(req, res) {
  return notImplemented(res);
}
