// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/crises
// Access: Patient or caregiver
//
// Task: List the user's crisis records, newest first.
//
// Rules:
//   - SELECT * FROM crises WHERE user_id = $1 ORDER BY started_at DESC.
//   - Paginate with getPagination(req.query): LIMIT $2 OFFSET $3. Run a second query, SELECT
//     COUNT(*), for the total, then sendSuccess(res, { data, pagination: paginationMeta(...) }).
//
// Tables: crises
// Spec: proposal feature 7
export async function listCrises(req, res) {
  return notImplemented(res);
}
