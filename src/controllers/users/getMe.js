// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/users/me
// Access: Logged in (any account type)
//
// Task: The logged in user with their profile.
//
// Rules:
//   - SELECT u.id, u.email, u.account_type, u.created_at, p.* FROM users u JOIN profiles p ON
//     p.user_id = u.id WHERE u.id = $1
//   - This is a JOIN: one row made from two tables that share user_id.
//
// Tables: users, profiles
// Spec: proposal feature 2
export async function getMe(req, res) {
  return notImplemented(res);
}
