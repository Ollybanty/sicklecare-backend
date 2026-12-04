// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/medications
// Access: Patient or caregiver
//
// Task: List the user's medication records, newest first.
//
// Rules:
//   - SELECT * FROM medications WHERE user_id = $1 ORDER BY created_at DESC.
//   - Paginate with getPagination(req.query): LIMIT $2 OFFSET $3. Run a second query, SELECT
//     COUNT(*), for the total, then sendSuccess(res, { data, pagination: paginationMeta(...) }).
//   - Optional ?active=true to show only medications still being taken.
//
// Tables: medications
// Spec: proposal feature 11
export async function listMedications(req, res) {
  return notImplemented(res);
}
