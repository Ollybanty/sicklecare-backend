// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/admissions
// Access: Patient or caregiver
//
// Task: Save a new admission record for the user.
//
// Rules:
//   - Body: hospital, reason, admitted_on, discharged_on, notes. Required: hospital, reason,
//     admitted_on.
//   - Add express-validator rules in src/validators/ and put them in the route before validate.
//   - INSERT INTO admissions (user_id, ...) VALUES ($1, ...) RETURNING *. user_id always comes
//     from req.user.id, never from the body.
//   - Return 201 with the new row.
//   - discharged_on before admitted_on fails the CHECK in the table. Validate it first for a
//     clearer message.
//
// Tables: admissions
// Spec: proposal feature 4
export async function createAdmission(req, res) {
  return notImplemented(res);
}
