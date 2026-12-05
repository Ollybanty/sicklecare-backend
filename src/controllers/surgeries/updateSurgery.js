// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { buildSet } from '../../utils/sql.js';
import { SURGERY_COLUMNS, SURGERY_FIELDS } from '../../services/medicalHistoryService.js';
import { sendSuccess } from '../../utils/respond.js';

// PATCH /api/v1/surgeries/:id  (Patient or caregiver)
// Only the fields sent change. Same pattern as updateAdmission.js.
export async function updateSurgery(req, res) {
  const { setClause, values } = buildSet(SURGERY_FIELDS, req.body);
  if (!setClause) {
    throw new AppError(400, 'NOTHING_TO_UPDATE', 'Send at least one field to change');
  }

  values.push(req.params.id, req.user.id);
  const { rows } = await query(
    `UPDATE surgeries SET ${setClause}
     WHERE id = $${values.length - 1} AND user_id = $${values.length}
     RETURNING ${SURGERY_COLUMNS}`,
    values,
  );

  if (!rows[0]) throw new AppError(404, 'SURGERY_NOT_FOUND', 'Surgery not found');
  sendSuccess(res, { data: { surgery: rows[0] }, message: 'Surgery updated' });
}
