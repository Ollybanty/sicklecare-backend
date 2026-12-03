// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// DELETE /api/v1/users/me
// Access: Logged in (any account type)
//
// Task: Delete the account and every record that belongs to it.
//
// Rules:
//   - Body: password, to confirm. Wrong password: 401 INVALID_CREDENTIALS.
//   - DELETE FROM users WHERE id = $1. Every other table has ON DELETE CASCADE, so all their
//     health records go with it. Health data is sensitive, so this matters.
//
// Tables: users (and every table through CASCADE)
// Spec: proposal section 10
export async function deleteMe(req, res) {
  return notImplemented(res);
}
