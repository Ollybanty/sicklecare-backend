// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/crises
// Access: Patient or caregiver
//
// Task: Save a new crisis record for the user.
//
// Rules:
//   - Body: started_at, ended_at, severity, triggers, treatment, hospital_care, notes. Required:
//     started_at, severity.
//   - Add express-validator rules in src/validators/ and put them in the route before validate.
//   - INSERT INTO crises (user_id, ...) VALUES ($1, ...) RETURNING *. user_id always comes from
//     req.user.id, never from the body.
//   - Return 201 with the new row.
//
// Tables: crises
// Spec: proposal feature 7
export async function createCrisis(req, res) {
  return notImplemented(res);
}
