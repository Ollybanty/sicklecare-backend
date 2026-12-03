// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/medications
// Access: Patient or caregiver
//
// Task: Save a new medication record for the user.
//
// Rules:
//   - Body: name, dose, times (e.g. ["08:00","20:00"]), start_date, end_date, is_active, notes.
//     Required: name, dose, times.
//   - Add express-validator rules in src/validators/ and put them in the route before validate.
//   - INSERT INTO medications (user_id, ...) VALUES ($1, ...) RETURNING *. user_id always comes
//     from req.user.id, never from the body.
//   - Return 201 with the new row.
//
// Tables: medications
// Spec: proposal feature 11
export async function createMedication(req, res) {
  return notImplemented(res);
}
