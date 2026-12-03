// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// DELETE /api/v1/admissions/:id
// Access: Patient or caregiver
//
// Task: Delete one of the user's admission records.
//
// Rules:
//   - DELETE FROM admissions WHERE id = $1 AND user_id = $2. rowCount 0 means 404
//     ADMISSION_NOT_FOUND.
//   - Return 200 with a message, e.g. { message: "Deleted" }.
//
// Tables: admissions
// Spec: proposal feature 4
export async function deleteAdmission(req, res) {
  return notImplemented(res);
}
