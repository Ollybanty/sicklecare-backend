// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/auth/register
// Access: Public
//
// Task: Create an account and email a link to verify the email address.
//
// Rules:
//   - Body: email, password, full_name, account_type (patient, caregiver or donor, default
//     patient).
//   - Lowercase and trim the email. Password at least RULES.PASSWORD_MIN_LENGTH characters. Hash
//     it with bcryptjs (RULES.BCRYPT_ROUNDS).
//   - In ONE transaction (withTransaction): INSERT INTO users ... RETURNING id, then INSERT INTO
//     profiles (user_id, full_name), then INSERT INTO email_tokens (purpose verify_email,
//     token_hash, expires_at now + RULES.VERIFY_EMAIL_TOKEN_HOURS).
//   - A registered email fails on the users_email_unique index, and the error handler turns that into
//     409 DUPLICATE_VALUE.
//   - After the transaction, email the link env.appUrl + "/api/v1/auth/verify-email?token=" +
//     token with trySendEmail.
//   - Return 201 with the user (never password_hash) and no token: they must verify first.
//
// Tables: users, profiles, email_tokens
// Spec: proposal feature 1
export async function register(req, res) {
  return notImplemented(res);
}
