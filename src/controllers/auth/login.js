// to be handled by: Oladele Ogunyemi
import bcrypt from 'bcryptjs';
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { signToken } from '../../utils/token.js';
import { RULES } from '../../utils/constants.js';
import { findPublicUser } from '../../services/authService.js';
import { sendSuccess } from '../../utils/respond.js';

// Compared against when the email doesn't exist, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync('no account has this password', RULES.BCRYPT_ROUNDS);

// POST /api/v1/auth/login  (Public)
// Body: email, password. Returns a token and the user.
export async function login(req, res) {
  const { email, password } = req.body;

  const { rows } = await query(
    `SELECT id, account_type, password_hash, is_verified, is_active
     FROM users WHERE lower(email) = $1`,
    [email],
  );
  const user = rows[0];

  // Wrong email and wrong password get exactly the same reply
  const passwordOk = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !passwordOk) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  }

  // Checked after the password, so a stranger learns nothing
  if (!user.is_active) {
    throw new AppError(403, 'ACCOUNT_DISABLED', 'This account has been disabled');
  }
  if (!user.is_verified) {
    throw new AppError(
      403,
      'EMAIL_NOT_VERIFIED',
      'Verify your email first. Check your inbox, or ask for a new link.',
    );
  }

  sendSuccess(res, {
    data: { token: signToken(user), user: await findPublicUser(user.id) },
    message: 'Logged in',
  });
}
