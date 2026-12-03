// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// DELETE /api/v1/transfusions/:id
// Access: Patient or caregiver
//
// Task: Delete one of the user's transfusion records.
//
// Rules:
//   - DELETE FROM transfusions WHERE id = $1 AND user_id = $2. rowCount 0 means 404
//     TRANSFUSION_NOT_FOUND.
//   - Return 200 with a message, e.g. { message: "Deleted" }.
//
// Tables: transfusions
// Spec: proposal feature 8
export async function deleteTransfusion(req, res) {
  return notImplemented(res);
}
