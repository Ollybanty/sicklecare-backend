// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { MEDICATION_COLUMNS, MEDICATION_FIELDS } from '../../services/scheduleService.js';
import { AppError } from '../../utils/AppError.js';
import { buildSet } from '../../utils/sql.js';
import { sendSuccess } from '../../utils/respond.js';

const CHECK_FAILED = '23514';

// PATCH /api/v1/medications/:id  (Patient or caregiver)
// New times apply from the next dose
export async function updateMedication(req, res) {
  const { setClause, values } = buildSet(MEDICATION_FIELDS, req.body);
  if (!setClause) {
    throw new AppError(400, 'NOTHING_TO_UPDATE', 'Send at least one field to change');
  }

  values.push(req.params.id, req.user.id);
  let rows;
  try {
    ({ rows } = await query(
      `UPDATE medications SET ${setClause}
       WHERE id = $${values.length - 1} AND user_id = $${values.length}
       RETURNING ${MEDICATION_COLUMNS}`,
      values,
    ));
  } catch (err) {
    // e.g. only end_date sent, earlier than the saved start_date
    if (err.code === CHECK_FAILED) {
      throw new AppError(400, 'INVALID_DATES', 'end_date cannot be before start_date');
    }
    throw err;
  }

  if (!rows[0]) throw new AppError(404, 'MEDICATION_NOT_FOUND', 'Medication not found');
  sendSuccess(res, { data: { medication: rows[0] }, message: 'Medication updated' });
}
