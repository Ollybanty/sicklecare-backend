import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Login token. Clients send it as Authorization: Bearer <token>
// Each token gets its own id (jti), so logout can block just that token
export function signToken(user) {
  return jwt.sign({ sub: user.id, type: user.account_type }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    jwtid: crypto.randomUUID(),
  });
}

// Returns the payload, or throws if the token is invalid or expired
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

// For the links in verify and reset emails: 64 random characters
export function randomToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Only the hash is stored. SHA 256, not bcrypt, so we can look the token up by its hash.
export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
