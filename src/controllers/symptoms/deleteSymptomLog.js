// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// DELETE /api/v1/symptoms/:id
// Access: Patient or caregiver
//
// Task: Delete one of the user's symptom log records.
//
// Rules:
//   - DELETE FROM symptom_logs WHERE id = $1 AND user_id = $2. rowCount 0 means 404
//     SYMPTOM_LOG_NOT_FOUND.
//   - Return 200 with a message, e.g. { message: "Deleted" }.
//
// Tables: symptom_logs
// Spec: proposal feature 5
export async function deleteSymptomLog(req, res) {
  return notImplemented(res);
}
