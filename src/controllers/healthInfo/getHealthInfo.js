// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { HEALTH_INFO_COLUMNS } from '../../services/profileService.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/health-info  (Patient or caregiver)
// Genotype, blood group, other conditions, allergies and baseline values.
export async function getHealthInfo(req, res) {
  const { rows } = await query(
    `SELECT ${HEALTH_INFO_COLUMNS} FROM health_info WHERE user_id = $1`,
    [req.user.id],
  );

  // null, not a 404, when nothing is saved yet, so the app can show an empty form
  sendSuccess(res, { data: { health_info: rows[0] ?? null } });
}
