// Shared by the auth controllers: the user details we send back, and the single use email tokens.
import { query } from '../config/db.js';
import { hashToken, randomToken } from '../utils/token.js';

// The account as the API shows it. Columns are listed so password_hash never leaks.
export async function findPublicUser(userId) {
  const { rows } = await query(
    `SELECT u.id, u.email, u.account_type, u.is_verified, u.created_at, p.full_name
     FROM users u
     LEFT JOIN profiles p ON p.user_id = u.id
     WHERE u.id = $1`,
    [userId],
  );
  return rows[0] ?? null;
}

// Makes a verify or reset token and returns it. Only its hash is saved.
// db can be the pool or a transaction client.
export async function createEmailToken(db, { userId, purpose, minutes }) {
  const token = randomToken();
  await db.query(
    `INSERT INTO email_tokens (user_id, purpose, token_hash, expires_at)
     VALUES ($1, $2, $3, now() + make_interval(mins => $4))`,
    [userId, purpose, hashToken(token), minutes],
  );
  return token;
}

// Older unused tokens of the same kind stop working, so only the newest email's link works
export async function retireEmailTokens(db, { userId, purpose }) {
  await db.query(
    `UPDATE email_tokens SET used_at = now()
     WHERE user_id = $1 AND purpose = $2 AND used_at IS NULL`,
    [userId, purpose],
  );
}

// The token row if it's real, unused and not expired, otherwise null
export async function findUsableEmailToken(db, { token, purpose }) {
  const { rows } = await db.query(
    `SELECT id, user_id FROM email_tokens
     WHERE token_hash = $1 AND purpose = $2 AND used_at IS NULL AND expires_at > now()`,
    [hashToken(token), purpose],
  );
  return rows[0] ?? null;
}
