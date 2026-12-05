// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { buildSet } from '../../utils/sql.js';
import { ADMISSION_COLUMNS, ADMISSION_FIELDS } from '../../services/medicalHistoryService.js';
import { sendSuccess } from '../../utils/respond.js';

// Postgres error code for a failed CHECK rule
const CHECK_FAILED = '23514';

// PATCH /api/v1/admissions/:id  (Patient or caregiver)
// Body: any of hospital, reason, admitted_on, discharged_on, notes. Only those change.
export async function updateAdmission(req, res) {
  const { setClause, values } = buildSet(ADMISSION_FIELDS, req.body);
  if (!setClause) {
    throw new AppError(400, 'NOTHING_TO_UPDATE', 'Send at least one field to change');
  }

  // user_id in the WHERE means another user's id gets the same 404 as an unknown one
  values.push(req.params.id, req.user.id);
  let rows;
  try {
    ({ rows } = await query(
      `UPDATE admissions SET ${setClause}
       WHERE id = $${values.length - 1} AND user_id = $${values.length}
       RETURNING ${ADMISSION_COLUMNS}`,
      values,
    ));
  } catch (err) {
    // A date order the validator can't see, e.g. only discharged_on sent
    if (err.code === CHECK_FAILED) {
      throw new AppError(400, 'INVALID_DATES', 'discharged_on cannot be before admitted_on');
    }
    throw err;
  }

  if (!rows[0]) throw new AppError(404, 'ADMISSION_NOT_FOUND', 'Admission not found');
  sendSuccess(res, { data: { admission: rows[0] }, message: 'Admission updated' });
}
