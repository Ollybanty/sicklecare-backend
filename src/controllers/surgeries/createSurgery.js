// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/surgeries
// Access: Patient or caregiver
//
// Task: Save a new surgery record for the user.
//
// Rules:
//   - Body: procedure_name, hospital, surgery_date, notes. Required: procedure_name,
//     surgery_date.
//   - Add express-validator rules in src/validators/ and put them in the route before validate.
//   - INSERT INTO surgeries (user_id, ...) VALUES ($1, ...) RETURNING *. user_id always comes
//     from req.user.id, never from the body.
//   - Return 201 with the new row.
//
// Tables: surgeries
// Spec: proposal feature 4
export async function createSurgery(req, res) {
  return notImplemented(res);
}
