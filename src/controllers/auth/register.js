// to be handled by: Oladele Ogunyemi
import bcrypt from 'bcryptjs';
import { withTransaction } from '../../config/db.js';
import { ACCOUNT_TYPES, RULES, TOKEN_PURPOSES } from '../../utils/constants.js';
import { createEmailToken } from '../../services/authService.js';
import { verifyEmailMessage } from '../../services/authEmails.js';
import { trySendEmail } from '../../services/emailService.js';
import { sendSuccess } from '../../utils/respond.js';

// POST /api/v1/auth/register  (Public)
// Body: email, password, full_name, account_type (optional, default patient)
// Creates the account and emails a link to verify it. No login token yet: verify first.
export async function register(req, res) {
  const { email, password, full_name, account_type = ACCOUNT_TYPES.PATIENT } = req.body;
  const password_hash = await bcrypt.hash(password, RULES.BCRYPT_ROUNDS);

  // All three inserts succeed or none do. A taken email becomes a 409 in the error handler.
  const { user, token } = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO users (email, password_hash, account_type)
       VALUES ($1, $2, $3)
       RETURNING id, email, account_type, is_verified, created_at`,
      [email, password_hash, account_type],
    );
    const newUser = rows[0];

    await client.query('INSERT INTO profiles (user_id, full_name) VALUES ($1, $2)', [
      newUser.id,
      full_name,
    ]);

    const verifyToken = await createEmailToken(client, {
      userId: newUser.id,
      purpose: TOKEN_PURPOSES.VERIFY_EMAIL,
      minutes: RULES.VERIFY_EMAIL_TOKEN_HOURS * 60,
    });
    return { user: { ...newUser, full_name }, token: verifyToken };
  });

  // Sent after the transaction. trySendEmail never throws.
  const emailSent = await trySendEmail(
    verifyEmailMessage({ to: email, fullName: full_name, token }),
    { label: 'verify email', userId: user.id },
  );

  sendSuccess(res, {
    status: 201,
    data: { user },
    message: emailSent
      ? 'Account created. Check your email for a link to verify it.'
      : "Account created, but the verification email couldn't be sent. Use resend verification.",
  });
}
