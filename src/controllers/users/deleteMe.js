// to be handled by: Oladele Ogunyemi
import bcrypt from 'bcryptjs';
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// DELETE /api/v1/users/me  (Logged in)
// Body: password, to confirm. Deletes the account and everything that belongs to it.
export async function deleteMe(req, res) {
  const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  if (!(await bcrypt.compare(req.body.password, rows[0].password_hash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Password is incorrect');
  }

  // ON DELETE CASCADE removes everything else that belongs to the user
  await query('DELETE FROM users WHERE id = $1', [req.user.id]);
  sendSuccess(res, { message: 'Your account and all your records have been deleted.' });
}
