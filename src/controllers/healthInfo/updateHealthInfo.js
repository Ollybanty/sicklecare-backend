// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// PUT /api/v1/health-info
// Access: Patient or caregiver
//
// Task: Create or update the health information in one call.
//
// Rules:
//   - Body: genotype (GENOTYPES), blood_group (BLOOD_GROUPS), other_conditions and allergies
//     (arrays of strings), baseline_hb, on_hydroxyurea, notes.
//   - This is an "upsert": INSERT INTO health_info (user_id, ...) VALUES (...) ON CONFLICT
//     (user_id) DO UPDATE SET genotype = EXCLUDED.genotype, ... RETURNING *. EXCLUDED is the row
//     you tried to insert.
//   - pg turns a JavaScript array into a Postgres array by itself, so pass other_conditions as
//     is.
//
// Tables: health_info
// Spec: proposal feature 3
export async function updateHealthInfo(req, res) {
  return notImplemented(res);
}
