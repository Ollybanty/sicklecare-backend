// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// DELETE /api/v1/medications/:id
// Access: Patient or caregiver
//
// Task: Delete one of the user's medication records.
//
// Rules:
//   - DELETE FROM medications WHERE id = $1 AND user_id = $2. rowCount 0 means 404
//     MEDICATION_NOT_FOUND.
//   - Return 200 with a message, e.g. { message: "Deleted" }.
//
// Tables: medications
// Spec: proposal feature 11
export async function deleteMedication(req, res) {
  return notImplemented(res);
}
