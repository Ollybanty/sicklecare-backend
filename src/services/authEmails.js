// The verify and reset emails, in plain text and HTML
import { env } from '../config/env.js';
import { RULES } from '../utils/constants.js';

// Escapes a name before it goes into HTML, so a name like <b>Ade</b> shows as text
export const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function layout(
  title,
  bodyHtml,
  footer = "If you didn't ask for this, you can ignore this email.",
) {
  return `<div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; color: #222">
  <h2 style="color: #a0182b">SickleCare</h2>
  <h3>${title}</h3>
  ${bodyHtml}
  <p style="color: #777; font-size: 13px">${footer}</p>
</div>`;
}

export function verifyEmailMessage({ to, fullName, token }) {
  const link = `${env.appUrl}/api/v1/auth/verify-email?token=${token}`;
  const hours = RULES.VERIFY_EMAIL_TOKEN_HOURS;
  return {
    to,
    subject: 'Verify your SickleCare email',
    text: `Hi ${fullName},\n\nWelcome to SickleCare. Open this link to verify your email:\n${link}\n\nThe link works for ${hours} hours.`,
    html: layout(
      'Verify your email',
      `<p>Hi ${escapeHtml(fullName)},</p>
  <p>Welcome to SickleCare. Click the button to verify your email.</p>
  <p><a href="${link}" style="background: #a0182b; color: #fff; padding: 10px 18px; border-radius: 6px; text-decoration: none">Verify my email</a></p>
  <p style="font-size: 13px">The link works for ${hours} hours.</p>`,
    ),
  };
}

// No frontend yet, so the email carries the token for POST /auth/reset-password
export function resetPasswordMessage({ to, fullName, token }) {
  const minutes = RULES.RESET_PASSWORD_TOKEN_MINUTES;
  return {
    to,
    subject: 'Reset your SickleCare password',
    text: `Hi ${fullName},\n\nUse this reset token to choose a new password:\n${token}\n\nIt works for ${minutes} minutes and only once.`,
    html: layout(
      'Reset your password',
      `<p>Hi ${escapeHtml(fullName)},</p>
  <p>Use this reset token to choose a new password:</p>
  <p style="font-family: monospace; background: #f4f4f4; padding: 10px; word-break: break-all">${token}</p>
  <p style="font-size: 13px">It works for ${minutes} minutes and only once.</p>`,
    ),
  };
}
