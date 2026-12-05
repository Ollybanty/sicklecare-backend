// to be handled by: Oladele Ogunyemi
import { query, withTransaction } from '../../config/db.js';
import { RULES, TOKEN_PURPOSES } from '../../utils/constants.js';
import { createEmailToken, retireEmailTokens } from '../../services/authService.js';
import { resetPasswordMessage } from '../../services/authEmails.js';
import { trySendEmail } from '../../services/emailService.js';
import { sendSuccess } from '../../utils/respond.js';

const REPLY = { message: 'If that email has an account, a reset token is on its way.' };

// POST /api/v1/auth/forgot-password  (Public)
// Body: email. Emails a reset token. Same reply whether or not the account exists.
export async function forgotPassword(req, res) {
  const { rows } = await query(
    `SELECT u.id, u.email, u.is_active, p.full_name
     FROM users u JOIN profiles p ON p.user_id = u.id
     WHERE lower(u.email) = $1`,
    [req.body.email],
  );
  const user = rows[0];
  if (!user || !user.is_active) return sendSuccess(res, REPLY);

  // Only the newest reset email works
  const token = await withTransaction(async (client) => {
    await retireEmailTokens(client, { userId: user.id, purpose: TOKEN_PURPOSES.RESET_PASSWORD });
    return createEmailToken(client, {
      userId: user.id,
      purpose: TOKEN_PURPOSES.RESET_PASSWORD,
      minutes: RULES.RESET_PASSWORD_TOKEN_MINUTES,
    });
  });

  await trySendEmail(resetPasswordMessage({ to: user.email, fullName: user.full_name, token }), {
    label: 'reset password',
    userId: user.id,
  });
  sendSuccess(res, REPLY);
}
