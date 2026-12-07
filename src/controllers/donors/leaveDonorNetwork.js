// to be handled by: Orji Onyinyechi Lilian
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// Removes the authenticated user from the blood donor network.
export async function leaveDonorNetwork(req, res) {
  const { rows } = await query(
    `DELETE FROM donors
     WHERE user_id = $1
     RETURNING user_id`,
    [req.user.id],
  );

  if (rows.length === 0) {
    throw new AppError(404, 'NOT_A_DONOR', 'You have not joined the donor network');
  }

  return sendSuccess(res, {
    data: { user_id: rows[0].user_id },
    message: 'You have successfully left the donor network',
  });
}
