import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/token.js';
import { ACCOUNT_TYPES } from '../utils/constants.js';

const invalidToken = () =>
  new AppError(401, 'INVALID_TOKEN', 'Your session is invalid or has expired. Log in again');

// Requires a logged in, verified, active user and sets req.user ({ id, email, account_type })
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

  // Read the user again on every request, so a disabled or deleted account stops working
  // straight away instead of when the token expires
  const { rows } = await query(
    'SELECT id, email, account_type, is_verified, is_active FROM users WHERE id = $1',
    [payload.sub],
  );
  const user = rows[0];
  if (!user || !user.is_active) throw invalidToken();
  if (!user.is_verified) {
    throw new AppError(403, 'EMAIL_NOT_VERIFIED', 'Verify your email to continue');
  }

  req.user = user;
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
