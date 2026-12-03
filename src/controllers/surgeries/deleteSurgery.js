// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// DELETE /api/v1/surgeries/:id
// Access: Patient or caregiver
//
// Task: Delete one of the user's surgery records.
//
// Rules:
//   - DELETE FROM surgeries WHERE id = $1 AND user_id = $2. rowCount 0 means 404
//     SURGERY_NOT_FOUND.
//   - Return 200 with a message, e.g. { message: "Deleted" }.
//
// Tables: surgeries
// Spec: proposal feature 4
export async function deleteSurgery(req, res) {
  return notImplemented(res);
}
