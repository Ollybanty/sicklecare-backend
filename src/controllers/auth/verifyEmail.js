// to be handled by: Oladele Ogunyemi
import { validationResult } from 'express-validator';
import { withTransaction } from '../../config/db.js';
import { TOKEN_PURPOSES } from '../../utils/constants.js';
import { findUsableEmailToken } from '../../services/authService.js';

// GET /api/v1/auth/verify-email?token=...  (Public)
// Opened in a browser, so it replies with a small page instead of JSON
export async function verifyEmail(req, res) {
  const failed = () =>
    res
      .status(400)
      .send(
        page(
          'This link has expired or was already used',
          'Log in to check if your email is verified. If not, ask for a new link with resend verification.',
        ),
      );

  // The route's rules only check the token's shape. A bad one gets the same page.
  if (!validationResult(req).isEmpty()) return failed();

  const verified = await withTransaction(async (client) => {
    const row = await findUsableEmailToken(client, {
      token: req.query.token,
      purpose: TOKEN_PURPOSES.VERIFY_EMAIL,
    });
    if (!row) return false;

    await client.query('UPDATE users SET is_verified = true WHERE id = $1', [row.user_id]);
    await client.query('UPDATE email_tokens SET used_at = now() WHERE id = $1', [row.id]);
    return true;
  });

  if (!verified) return failed();
  res.send(page('Your email is verified', 'You can now log in to SickleCare.'));
}

function page(title, text) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SickleCare</title></head>
<body style="font-family: Arial, sans-serif; max-width: 520px; margin: 60px auto; padding: 0 16px; color: #222">
<h2 style="color: #a0182b">SickleCare</h2><h3>${title}</h3><p>${text}</p></body></html>`;
}
