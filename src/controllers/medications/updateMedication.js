// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// PATCH /api/v1/medications/:id
// Access: Patient or caregiver
//
// Task: Edit one of the user's medication records. Only the fields sent change.
//
// Rules:
//   - Build the SET list only from fields that were sent, with numbered params ($1, $2 ...).
//     Never put body values into the SQL text itself.
//   - UPDATE medications SET ... WHERE id = $n AND user_id = $m RETURNING *. updated_at is set by
//     a trigger.
//   - No fields sent: 400 NOTHING_TO_UPDATE.
//   - Only the user's own rows: WHERE id = $1 AND user_id = $2 (req.user.id). No row: 404
//     MEDICATION_NOT_FOUND, never 403, so nobody learns another user's ids exist.
//
// Tables: medications
// Spec: proposal feature 11
export async function updateMedication(req, res) {
  return notImplemented(res);
}
