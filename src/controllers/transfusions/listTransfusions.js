// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/transfusions
// Access: Patient or caregiver
//
// Task: List the user's transfusion records, newest first.
//
// Rules:
//   - SELECT * FROM transfusions WHERE user_id = $1 ORDER BY transfused_on DESC.
//   - Paginate with getPagination(req.query): LIMIT $2 OFFSET $3. Run a second query, SELECT
//     COUNT(*), for the total, then sendSuccess(res, { data, pagination: paginationMeta(...) }).
//
// Tables: transfusions
// Spec: proposal feature 8
export async function listTransfusions(req, res) {
  return notImplemented(res);
}
