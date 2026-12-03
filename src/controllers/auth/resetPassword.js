// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/auth/reset-password
// Access: Public
//
// Task: Set a new password with the token from the reset email.
//
// Rules:
//   - Body: token, password. Check the token like verifyEmail does, purpose reset_password.
//   - In one transaction: update password_hash, and mark this token and any other unused reset
//     tokens for the user as used.
//
// Tables: users, email_tokens
// Spec: proposal feature 1
export async function resetPassword(req, res) {
  return notImplemented(res);
}
