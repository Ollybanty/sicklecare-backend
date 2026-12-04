// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { sendSuccess } from '../../utils/respond.js';

// POST /api/v1/auth/logout  (Logged in)
// Blocks the token this request was sent with. Other devices stay logged in.
// The app should also delete its saved token.
export async function logout(req, res) {
  // Logging out twice with the same token is fine, not an error
  await query(
    `INSERT INTO revoked_tokens (jti, user_id, expires_at)
     VALUES ($1, $2, to_timestamp($3))
     ON CONFLICT (jti) DO NOTHING`,
    [req.token.jti, req.user.id, req.token.exp],
  );
  sendSuccess(res, { message: 'Logged out' });
}
