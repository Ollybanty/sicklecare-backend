import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  forgotPasswordLimiter,
  loginLimiter,
  registerLimiter,
  resendVerificationLimiter,
  resetPasswordLimiter,
} from '../middleware/rateLimit.js';
import {
  emailOnlyRules,
  loginRules,
  registerRules,
  resetPasswordRules,
  verifyEmailRules,
} from '../validators/authValidators.js';
import { register } from '../controllers/auth/register.js';
import { verifyEmail } from '../controllers/auth/verifyEmail.js';
import { resendVerification } from '../controllers/auth/resendVerification.js';
import { login } from '../controllers/auth/login.js';
import { logout } from '../controllers/auth/logout.js';
import { forgotPassword } from '../controllers/auth/forgotPassword.js';
import { resetPassword } from '../controllers/auth/resetPassword.js';

// Sign up, email verification, login, logout and password reset
const router = Router();

router.post('/auth/register', registerLimiter, registerRules, validate, register);
// No validate here: the link is opened in a browser, so verifyEmail shows its own page
router.get('/auth/verify-email', verifyEmailRules, verifyEmail);
router.post(
  '/auth/resend-verification',
  resendVerificationLimiter,
  emailOnlyRules,
  validate,
  resendVerification,
);
router.post('/auth/login', loginLimiter, loginRules, validate, login);
router.post('/auth/logout', requireAuth, logout);
router.post(
  '/auth/forgot-password',
  forgotPasswordLimiter,
  emailOnlyRules,
  validate,
  forgotPassword,
);
router.post(
  '/auth/reset-password',
  resetPasswordLimiter,
  resetPasswordRules,
  validate,
  resetPassword,
);

export default router;
