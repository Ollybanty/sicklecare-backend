// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/symptoms
// Access: Patient or caregiver
//
// Task: List the user's symptom log records, newest first.
//
// Rules:
//   - SELECT * FROM symptom_logs WHERE user_id = $1 ORDER BY logged_at DESC.
//   - Paginate with getPagination(req.query): LIMIT $2 OFFSET $3. Run a second query, SELECT
//     COUNT(*), for the total, then sendSuccess(res, { data, pagination: paginationMeta(...) }).
//   - Optional filters ?from= and ?to= (dates) on logged_at. Add each one to the WHERE only when
//     it was sent.
//
// Tables: symptom_logs
// Spec: proposal feature 5
export async function listSymptomLogs(req, res) {
  return notImplemented(res);
}
