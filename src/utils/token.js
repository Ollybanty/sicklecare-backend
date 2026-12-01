import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Login token. Clients send it as Authorization: Bearer <token>
export function signToken(user) {
  return jwt.sign({ sub: user.id, type: user.account_type }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

// Returns the token's payload, or throws if it's invalid or expired
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

// For the links in verify and reset emails: 64 random characters
export function randomToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Only the hash is stored, so a leaked database can't be used to verify or reset anyone.
// SHA 256 rather than bcrypt, so we can look the token up by its hash. That's safe because
// the token is long and random, not a guessable password.
export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
