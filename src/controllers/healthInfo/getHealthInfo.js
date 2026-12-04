// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/health-info
// Access: Patient or caregiver
//
// Task: Genotype, blood group, other conditions, allergies and baseline values.
//
// Rules:
//   - SELECT * FROM health_info WHERE user_id = $1. No row yet: sendSuccess(res, { data: null }), not a 404,
//     so the app can show an empty form.
//
// Tables: health_info
// Spec: proposal feature 3
export async function getHealthInfo(req, res) {
  return notImplemented(res);
}
