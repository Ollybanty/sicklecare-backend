// to be handled by: Orji Onyinyechi Lilian
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// Retrieves the authenticated user's donor profile.
export async function getDonorProfile(req, res) {
  const { rows } = await query(
    `SELECT user_id, blood_group, city, state,
            is_available, last_donated_on, created_at, updated_at
     FROM donors
     WHERE user_id = $1`,
    [req.user.id],
  );

  if (rows.length === 0) {
    throw new AppError(404, 'NOT_A_DONOR', 'You have not joined the donor network');
  }

  return sendSuccess(res, {
    data: { donor: rows[0] },
    message: 'Donor profile retrieved successfully',
  });
}
