// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/appointments
// Access: Patient or caregiver
//
// Task: List the user's appointment records, soonest first.
//
// Rules:
//   - SELECT * FROM appointments WHERE user_id = $1 ORDER BY scheduled_at.
//   - Paginate with getPagination(req.query): LIMIT $2 OFFSET $3. Run a second query, SELECT
//     COUNT(*), for the total, then sendSuccess(res, { data, pagination: paginationMeta(...) }).
//   - Optional ?upcoming=true for scheduled_at >= now(), soonest first.
//
// Tables: appointments
// Spec: proposal feature 10
export async function listAppointments(req, res) {
  return notImplemented(res);
}
