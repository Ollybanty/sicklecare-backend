// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { PROFILE_COLUMNS } from '../../services/profileService.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/profile  (Logged in, any account type)
// The user's biodata and emergency contact.
// For a caregiver account, these are the details of the person they care for.
export async function getProfile(req, res) {
  const { rows } = await query(`SELECT ${PROFILE_COLUMNS} FROM profiles WHERE user_id = $1`, [
    req.user.id,
  ]);

  // register always creates the profile row
  sendSuccess(res, { data: { profile: rows[0] } });
}
