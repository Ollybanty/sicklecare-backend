// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/auth/login
// Access: Public
//
// Task: Log in with email and password and get a token.
//
// Rules:
//   - Body: email, password. Wrong email or wrong password: the same 401 INVALID_CREDENTIALS, so
//     nobody learns which was wrong.
//   - Not verified: 403 EMAIL_NOT_VERIFIED. Not active: 403 ACCOUNT_DISABLED.
//   - Return { token: signToken(user), user } without password_hash.
//
// Tables: users
// Spec: proposal feature 1
export async function login(req, res) {
  return notImplemented(res);
}
