// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/profile
// Access: Logged in (any account type)
//
// Task: The user's biodata and emergency contact.
//
// Rules:
//   - SELECT * FROM profiles WHERE user_id = $1. The row is created at register, so it always
//     exists.
//
// Tables: profiles
// Spec: proposal feature 2
export async function getProfile(req, res) {
  return notImplemented(res);
}
