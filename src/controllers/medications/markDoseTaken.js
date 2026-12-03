// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// PATCH /api/v1/medications/doses/:id
// Access: Patient or caregiver
//
// Task: Mark a dose as taken, or undo it.
//
// Rules:
//   - Body: taken (true or false). Sets taken_at to now(), or back to NULL.
//   - WHERE id = $1 AND user_id = $2, 404 DOSE_NOT_FOUND otherwise.
//
// Tables: medication_doses
// Spec: proposal feature 11
export async function markDoseTaken(req, res) {
  return notImplemented(res);
}
