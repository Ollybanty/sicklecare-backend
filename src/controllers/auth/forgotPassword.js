// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/auth/forgot-password
// Access: Public
//
// Task: Email a password reset link.
//
// Rules:
//   - Body: email. Always reply 200 with the same message (see resendVerification).
//   - Token purpose reset_password, expires in RULES.RESET_PASSWORD_TOKEN_MINUTES. The link can
//     point to a frontend page later. For now the token in the email is enough for Postman.
//
// Tables: users, email_tokens
// Spec: proposal feature 1
export async function forgotPassword(req, res) {
  return notImplemented(res);
}
