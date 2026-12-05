import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/token.js';
import { ACCOUNT_TYPES } from '../utils/constants.js';

const invalidToken = () =>
  new AppError(401, 'INVALID_TOKEN', 'Your session is invalid or has expired. Log in again');

// Requires a logged in, verified, active user. Sets req.user ({ id, email, account_type, ... })
// and req.token ({ jti, exp }), which logout needs.
export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Please log in to continue');
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw invalidToken();
  }
  if (!payload.jti) throw invalidToken();

  // Loads the user and checks whether this token was logged out, in one query
  const { rows } = await query(
    `SELECT id, email, account_type, is_verified, is_active, password_changed_at,
            EXISTS (SELECT 1 FROM revoked_tokens WHERE jti = $2) AS logged_out
     FROM users
     WHERE id = $1`,
    [payload.sub, payload.jti],
  );
  const user = rows[0];
  if (!user || !user.is_active || user.logged_out) throw invalidToken();

  // Tokens issued before the last password reset are refused. iat is in seconds.
  if (
    user.password_changed_at &&
    payload.iat < Math.floor(user.password_changed_at.getTime() / 1000)
  ) {
    throw invalidToken();
  }

  if (!user.is_verified) {
    throw new AppError(403, 'EMAIL_NOT_VERIFIED', 'Verify your email to continue');
  }

  req.user = {
    id: user.id,
    email: user.email,
    account_type: user.account_type,
  };
  req.token = { jti: payload.jti, exp: payload.exp };
  next();
}

// Only the listed account types may continue. Use after requireAuth.
export function requireAccountType(...allowed) {
  return (req, res, next) => {
    if (!allowed.includes(req.user.account_type)) {
      throw new AppError(403, 'FORBIDDEN', 'Your account type cannot do this');
    }
    next();
  };
}

// Health records belong to patients and caregivers. Donor accounts only use the donor network.
export const requirePatient = requireAccountType(ACCOUNT_TYPES.PATIENT, ACCOUNT_TYPES.CAREGIVER);
