// to be handled by: Orji Onyinyechi Lilian
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/donors/me
// Access: Logged in (any account type)
//
// Task: The user's own donor details.
//
// Rules:
//   - No row: 404 NOT_A_DONOR.
//
// Tables: donors
// Spec: proposal feature 9
export async function getDonorProfile(req, res) {
  return notImplemented(res);
}
