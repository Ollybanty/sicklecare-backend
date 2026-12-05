import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { sendError } from '../utils/respond.js';

// Same length hashes let timingSafeEqual compare without leaking how much of the guess was right
const hash = (text) => crypto.createHash('sha256').update(text).digest();
const matches = (given, expected) => crypto.timingSafeEqual(hash(given), hash(expected));

// HTTP Basic auth: the browser asks for a username and password before showing the docs
export function docsAuth(req, res, next) {
  const [scheme, encoded] = (req.headers.authorization || '').split(' ');

  if (scheme === 'Basic' && encoded) {
    const decoded = Buffer.from(encoded, 'base64').toString();
    const colon = decoded.indexOf(':');
    if (colon !== -1) {
      // Both are always checked, so the time taken doesn't hint that the username was right
      const userOk = matches(decoded.slice(0, colon), env.docsUsername);
      const passOk = matches(decoded.slice(colon + 1), env.docsPassword);
      if (userOk && passOk) return next();
    }
  }

  // Makes the browser show its login box
  res.set('WWW-Authenticate', 'Basic realm="SickleCare API docs", charset="UTF-8"');
  return sendError(res, 401, 'DOCS_LOGIN_REQUIRED', 'Enter the docs username and password');
}
