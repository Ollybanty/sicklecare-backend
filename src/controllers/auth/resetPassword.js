// to be handled by: Oladele Ogunyemi
import bcrypt from 'bcryptjs';
import { withTransaction } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { RULES, TOKEN_PURPOSES } from '../../utils/constants.js';
import { findUsableEmailToken, retireEmailTokens } from '../../services/authService.js';
import { sendSuccess } from '../../utils/respond.js';

// POST /api/v1/auth/reset-password  (Public)
// Body: token (from the email), password (the new one)
// Sets the new password and logs the account out on every device.
export async function resetPassword(req, res) {
  const { token, password } = req.body;
  const password_hash = await bcrypt.hash(password, RULES.BCRYPT_ROUNDS);

  const done = await withTransaction(async (client) => {
    const row = await findUsableEmailToken(client, {
      token,
      purpose: TOKEN_PURPOSES.RESET_PASSWORD,
    });
    if (!row) return false;

    // Older tokens stop working (see requireAuth). A reset also verifies the email.
    await client.query(
      `UPDATE users
       SET password_hash = $1, password_changed_at = now(), is_verified = true
       WHERE id = $2`,
      [password_hash, row.user_id],
    );
    // Retire this and any other unused reset token
    await retireEmailTokens(client, {
      userId: row.user_id,
      purpose: TOKEN_PURPOSES.RESET_PASSWORD,
    });
    return true;
  });

  if (!done) {
    throw new AppError(
      400,
      'INVALID_OR_EXPIRED_TOKEN',
      'This reset token has expired or was already used. Ask for a new one.',
    );
  }
  sendSuccess(res, { message: 'Password changed. Log in with your new password.' });
}
