// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { HEALTH_INFO_COLUMNS } from '../../services/profileService.js';
import { sendSuccess } from '../../utils/respond.js';

// PUT /api/v1/health-info  (Patient or caregiver)
// Body: genotype, blood_group, other_conditions, allergies, baseline_hb, on_hydroxyurea, notes
// Replaces the whole record, so a field left out goes back to empty.
export async function updateHealthInfo(req, res) {
  const b = req.body;

  // Upsert: inserts the row, or updates it if this user already has one
  const { rows } = await query(
    `INSERT INTO health_info
       (user_id, genotype, blood_group, other_conditions, allergies, baseline_hb, on_hydroxyurea, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (user_id) DO UPDATE SET
       genotype = EXCLUDED.genotype,
       blood_group = EXCLUDED.blood_group,
       other_conditions = EXCLUDED.other_conditions,
       allergies = EXCLUDED.allergies,
       baseline_hb = EXCLUDED.baseline_hb,
       on_hydroxyurea = EXCLUDED.on_hydroxyurea,
       notes = EXCLUDED.notes
     RETURNING ${HEALTH_INFO_COLUMNS}`,
    [
      req.user.id,
      b.genotype ?? null,
      b.blood_group ?? null,
      // new Set drops repeated items
      [...new Set(b.other_conditions ?? [])],
      [...new Set(b.allergies ?? [])],
      b.baseline_hb ?? null,
      b.on_hydroxyurea ?? false,
      b.notes ?? null,
    ],
  );

  sendSuccess(res, { data: { health_info: rows[0] }, message: 'Health information saved' });
}
