// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/auth/verify-email
// Access: Public
//
// Task: The link in the verification email. Marks the email as verified.
//
// Rules:
//   - Query: token. Look it up by hashToken(token), purpose verify_email, used_at IS NULL,
//     expires_at > now().
//   - Not found or expired: 400 INVALID_OR_EXPIRED_LINK.
//   - In one transaction: UPDATE users SET is_verified = true, and UPDATE email_tokens SET
//     used_at = now().
//   - Opened in a browser, so a short HTML page ("Email verified, you can log in now") reads
//     better than JSON. Either is fine.
//
// Tables: users, email_tokens
// Spec: proposal feature 1
export async function verifyEmail(req, res) {
  return notImplemented(res);
}
