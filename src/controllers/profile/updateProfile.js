// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { buildSet } from '../../utils/sql.js';
import { EDITABLE_PROFILE_FIELDS, PROFILE_COLUMNS } from '../../services/profileService.js';
import { sendSuccess } from '../../utils/respond.js';

// PATCH /api/v1/profile  (Logged in, any account type)
// Body: any of EDITABLE_PROFILE_FIELDS. Only the fields sent change, and null clears one.
export async function updateProfile(req, res) {
  const { setClause, values } = buildSet(EDITABLE_PROFILE_FIELDS, req.body);
  if (!setClause) {
    throw new AppError(400, 'NOTHING_TO_UPDATE', 'Send at least one field to change');
  }

  values.push(req.user.id);
  const { rows } = await query(
    `UPDATE profiles SET ${setClause} WHERE user_id = $${values.length}
     RETURNING ${PROFILE_COLUMNS}`,
    values,
  );

  sendSuccess(res, { data: { profile: rows[0] }, message: 'Profile updated' });
}
