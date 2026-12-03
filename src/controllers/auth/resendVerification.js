// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/auth/resend-verification
// Access: Public
//
// Task: Send a new verification link.
//
// Rules:
//   - Body: email. Always reply 200 with the same message, whether or not the account exists, so
//     nobody can test which emails are registered.
//   - Only send if the user exists and is_verified is false. Mark their older verify tokens used
//     first.
//
// Tables: users, email_tokens
// Spec: proposal feature 1
export async function resendVerification(req, res) {
  return notImplemented(res);
}
