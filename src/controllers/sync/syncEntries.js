// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/sync
// Access: Patient or caregiver
//
// Task: Save entries made while offline, in one request.
//
// Rules:
//   - Body: { symptoms: [...], crises: [...] }, each entry with its own client_id (a UUID the app
//     made) plus the same fields as POST /symptoms and POST /crises. At most RULES.SYNC_MAX_ITEMS
//     in total.
//   - INSERT ... ON CONFLICT (client_id) DO NOTHING RETURNING id. An entry already saved (the app
//     sent it twice after a dropped connection) is skipped, not duplicated.
//   - Check every entry first. Return { saved: n, skipped: n, errors: [{ index, message }] } so
//     the app knows what to send again.
//   - One transaction for all good entries is simplest to explain.
//
// Tables: symptom_logs, crises
// Spec: proposal feature 13
export async function syncEntries(req, res) {
  return notImplemented(res);
}
