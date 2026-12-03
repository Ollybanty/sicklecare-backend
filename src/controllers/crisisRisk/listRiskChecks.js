// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/crisis-risk/history
// Access: Patient or caregiver
//
// Task: Past risk checks, newest first.
//
// Rules:
//   - SELECT id, score, level, factors, contact_alerted, created_at FROM risk_checks WHERE
//     user_id = $1 ORDER BY created_at DESC, paginated.
//
// Tables: risk_checks
// Spec: proposal feature 6
export async function listRiskChecks(req, res) {
  return notImplemented(res);
}
