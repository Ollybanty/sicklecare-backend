// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/surgeries
// Access: Patient or caregiver
//
// Task: List the user's surgery records, newest first.
//
// Rules:
//   - SELECT * FROM surgeries WHERE user_id = $1 ORDER BY surgery_date DESC.
//   - Paginate with getPagination(req.query): LIMIT $2 OFFSET $3. Run a second query, SELECT
//     COUNT(*), for the total, then sendSuccess(res, { data, pagination: paginationMeta(...) }).
//
// Tables: surgeries
// Spec: proposal feature 4
export async function listSurgeries(req, res) {
  return notImplemented(res);
}
