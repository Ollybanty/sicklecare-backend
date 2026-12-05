import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/respond.js';

// Caps how many requests one IP (or user) can make, which slows down anyone guessing
// passwords, and stops anyone using us to spam emails
function limiter(limit, minutes, extra = {}) {
  return rateLimit({
    ...extra,
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-8', // tells the client when it can try again
    legacyHeaders: false,
    handler: (req, res) =>
      sendError(
        res,
        429,
        'TOO_MANY_REQUESTS',
        `Too many attempts. Try again in ${minutes} minutes`,
      ),
  });
}

// Per logged in user instead of per IP. Goes after requireAuth.
const perUser = { keyGenerator: (req) => req.user.id };

export const registerLimiter = limiter(10, 15);
export const loginLimiter = limiter(10, 15);
export const resendVerificationLimiter = limiter(5, 15);
export const forgotPasswordLimiter = limiter(5, 15);
export const resetPasswordLimiter = limiter(10, 15);

// Protects the free Groq and OpenWeatherMap allowances
export const aiSummaryLimiter = limiter(10, 60, perUser);
export const crisisRiskLimiter = limiter(30, 60, perUser);

// Only wrong docs logins count, so a normal visit never hits the limit
export const docsLoginLimiter = limiter(10, 15, {
  skipSuccessfulRequests: true,
  skip: (req) => !req.headers.authorization,
});
