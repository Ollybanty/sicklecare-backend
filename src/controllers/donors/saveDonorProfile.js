// to be handled by: Orji Onyinyechi Lilian
import { notImplemented } from '../../utils/notImplemented.js';

// PUT /api/v1/donors/me
// Access: Logged in (any account type)
//
// Task: Join the donor network, or update donor details.
//
// Rules:
//   - Body: blood_group, city, state, is_available, last_donated_on. Any account type can be a
//     donor.
//   - Upsert: INSERT INTO donors (user_id, ...) ... ON CONFLICT (user_id) DO UPDATE SET ...
//     RETURNING *.
//
// Tables: donors
// Spec: proposal feature 9
export async function saveDonorProfile(req, res) {
  return notImplemented(res);
}
