// to be handled by: Oladele Ogunyemi
import { query, withTransaction } from '../../config/db.js';
import { RULES, TOKEN_PURPOSES } from '../../utils/constants.js';
import { createEmailToken, retireEmailTokens } from '../../services/authService.js';
import { verifyEmailMessage } from '../../services/authEmails.js';
import { trySendEmail } from '../../services/emailService.js';
import { sendSuccess } from '../../utils/respond.js';

const REPLY = {
  message: 'If that email has an account that still needs verifying, a new link is on its way.',
};

// POST /api/v1/auth/resend-verification  (Public)
// Body: email. Same reply whether or not the account exists.
export async function resendVerification(req, res) {
  const { rows } = await query(
    `SELECT u.id, u.email, u.is_verified, p.full_name
     FROM users u JOIN profiles p ON p.user_id = u.id
     WHERE lower(u.email) = $1`,
    [req.body.email],
  );
  const user = rows[0];
  if (!user || user.is_verified) return sendSuccess(res, REPLY);

  const token = await withTransaction(async (client) => {
    await retireEmailTokens(client, { userId: user.id, purpose: TOKEN_PURPOSES.VERIFY_EMAIL });
    return createEmailToken(client, {
      userId: user.id,
      purpose: TOKEN_PURPOSES.VERIFY_EMAIL,
      minutes: RULES.VERIFY_EMAIL_TOKEN_HOURS * 60,
    });
  });

  await trySendEmail(verifyEmailMessage({ to: user.email, fullName: user.full_name, token }), {
    label: 'verify email',
    userId: user.id,
  });
  sendSuccess(res, REPLY);
}
