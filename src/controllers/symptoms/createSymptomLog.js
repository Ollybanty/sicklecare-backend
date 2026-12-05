// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { SYMPTOM_LOG_COLUMNS, SYMPTOM_LOG_FIELDS } from '../../services/trackingService.js';
import { buildInsert } from '../../utils/sql.js';
import { sendSuccess } from '../../utils/respond.js';

// POST /api/v1/symptoms  (Patient or caregiver)
// Body: pain_level (required), logged_at, pain_locations, temperature_c, fatigue_level,
// water_intake_ml, sleep_hours, high_stress, had_trauma, mosquito_bites, notes
export async function createSymptomLog(req, res) {
  // Fields not sent get the table's DEFAULT. user_id is $1, so the rest start at $2.
  const { columns, placeholders, values } = buildInsert(SYMPTOM_LOG_FIELDS, req.body, 2);

  const { rows } = await query(
    `INSERT INTO symptom_logs (user_id, ${columns})
     VALUES ($1, ${placeholders})
     RETURNING ${SYMPTOM_LOG_COLUMNS}`,
    [req.user.id, ...values],
  );

  sendSuccess(res, { status: 201, data: { symptom_log: rows[0] }, message: 'Symptoms logged' });
}
