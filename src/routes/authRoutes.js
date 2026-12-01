import { Router } from 'express';
import {
  forgotPasswordLimiter,
  loginLimiter,
  registerLimiter,
  resendVerificationLimiter,
  resetPasswordLimiter,
} from '../middleware/rateLimit.js';
import { register } from '../controllers/auth/register.js';
import { verifyEmail } from '../controllers/auth/verifyEmail.js';
import { resendVerification } from '../controllers/auth/resendVerification.js';
import { login } from '../controllers/auth/login.js';
import { forgotPassword } from '../controllers/auth/forgotPassword.js';
import { resetPassword } from '../controllers/auth/resetPassword.js';

// Sign up, email verification, login and password reset
// Add each endpoint's validator rules between the checks and the controller, then validate.
const router = Router();

router.post('/auth/register', registerLimiter, register);
router.get('/auth/verify-email', verifyEmail);
router.post('/auth/resend-verification', resendVerificationLimiter, resendVerification);
router.post('/auth/login', loginLimiter, login);
router.post('/auth/forgot-password', forgotPasswordLimiter, forgotPassword);
router.post('/auth/reset-password', resetPasswordLimiter, resetPassword);

export default router;
