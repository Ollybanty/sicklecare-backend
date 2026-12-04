// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// DELETE /api/v1/symptoms/:id  (Patient or caregiver)
export async function deleteSymptomLog(req, res) {
  const { rowCount } = await query('DELETE FROM symptom_logs WHERE id = $1 AND user_id = $2', [
    req.params.id,
    req.user.id,
  ]);

  if (rowCount === 0) throw new AppError(404, 'SYMPTOM_LOG_NOT_FOUND', 'Symptom log not found');
  sendSuccess(res, { message: 'Symptom log deleted' });
}
