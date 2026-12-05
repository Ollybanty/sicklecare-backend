// to be handled by: Orji Onyinyechi Lilian
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/donors/search
// Access: Patient or caregiver
//
// Task: Find available donors who can give to the patient.
//
// Rules:
//   - Query: blood_group (default: from health_info), city (default: from profiles).
//   - Groups to search: COMPATIBLE_DONORS[blood_group]. SQL: WHERE is_available AND blood_group =
//     ANY($1) AND lower(city) = lower($2) AND user_id <> $3.
//   - Return only donor id, blood_group, city, state and last_donated_on. NEVER the name, email
//     or phone (proposal section 10).
//   - Leave out donors who gave blood in the last 3 months.
//
// Tables: donors, health_info, profiles
// Spec: proposal feature 9
export async function searchDonors(req, res) {
  return notImplemented(res);
}
