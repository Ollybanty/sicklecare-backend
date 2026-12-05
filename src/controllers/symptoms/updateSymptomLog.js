// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { buildSet } from '../../utils/sql.js';
import { SYMPTOM_LOG_COLUMNS, SYMPTOM_LOG_FIELDS } from '../../services/trackingService.js';
import { sendSuccess } from '../../utils/respond.js';

// PATCH /api/v1/symptoms/:id  (Patient or caregiver)
// Only the fields sent change
export async function updateSymptomLog(req, res) {
  const { setClause, values } = buildSet(SYMPTOM_LOG_FIELDS, req.body);
  if (!setClause) {
    throw new AppError(400, 'NOTHING_TO_UPDATE', 'Send at least one field to change');
  }

  values.push(req.params.id, req.user.id);
  const { rows } = await query(
    `UPDATE symptom_logs SET ${setClause}
     WHERE id = $${values.length - 1} AND user_id = $${values.length}
     RETURNING ${SYMPTOM_LOG_COLUMNS}`,
    values,
  );

  if (!rows[0]) throw new AppError(404, 'SYMPTOM_LOG_NOT_FOUND', 'Symptom log not found');
  sendSuccess(res, { data: { symptom_log: rows[0] }, message: 'Symptom log updated' });
}
