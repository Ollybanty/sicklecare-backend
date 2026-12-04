// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/admissions
// Access: Patient or caregiver
//
// Task: List the user's admission records, newest first.
//
// Rules:
//   - SELECT * FROM admissions WHERE user_id = $1 ORDER BY admitted_on DESC.
//   - Paginate with getPagination(req.query): LIMIT $2 OFFSET $3. Run a second query, SELECT
//     COUNT(*), for the total, then sendSuccess(res, { data, pagination: paginationMeta(...) }).
//
// Tables: admissions
// Spec: proposal feature 4
export async function listAdmissions(req, res) {
  return notImplemented(res);
}
