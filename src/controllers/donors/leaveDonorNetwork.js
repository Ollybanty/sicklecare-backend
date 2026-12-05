// to be handled by: Orji Onyinyechi Lilian
import { notImplemented } from '../../utils/notImplemented.js';

// DELETE /api/v1/donors/me
// Access: Logged in (any account type)
//
// Task: Leave the donor network.
//
// Rules:
//   - DELETE FROM donors WHERE user_id = $1. Their requests go too (ON DELETE CASCADE). Decide
//     with your partner if you'd rather keep them by setting is_available = false instead.
//
// Tables: donors
// Spec: proposal feature 9
export async function leaveDonorNetwork(req, res) {
  return notImplemented(res);
}
