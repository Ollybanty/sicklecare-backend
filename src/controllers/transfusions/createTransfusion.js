// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/transfusions
// Access: Patient or caregiver
//
// Task: Save a new transfusion record for the user.
//
// Rules:
//   - Body: transfused_on, hospital, units, reason, reactions. Required: transfused_on.
//   - Add express-validator rules in src/validators/ and put them in the route before validate.
//   - INSERT INTO transfusions (user_id, ...) VALUES ($1, ...) RETURNING *. user_id always comes
//     from req.user.id, never from the body.
//   - Return 201 with the new row.
//
// Tables: transfusions
// Spec: proposal feature 8
export async function createTransfusion(req, res) {
  return notImplemented(res);
}
