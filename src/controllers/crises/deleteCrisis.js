// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// DELETE /api/v1/crises/:id
// Access: Patient or caregiver
//
// Task: Delete one of the user's crisis records.
//
// Rules:
//   - DELETE FROM crises WHERE id = $1 AND user_id = $2. rowCount 0 means 404 CRISIS_NOT_FOUND.
//   - Return 200 with a message, e.g. { message: "Deleted" }.
//
// Tables: crises
// Spec: proposal feature 7
export async function deleteCrisis(req, res) {
  return notImplemented(res);
}
