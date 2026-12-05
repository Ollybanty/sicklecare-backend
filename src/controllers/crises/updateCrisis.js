// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { buildSet } from '../../utils/sql.js';
import { CRISIS_COLUMNS, CRISIS_FIELDS } from '../../services/trackingService.js';
import { sendSuccess } from '../../utils/respond.js';

// Postgres error code for a failed CHECK rule
const CHECK_FAILED = '23514';

// PATCH /api/v1/crises/:id  (Patient or caregiver)
// Only the fields sent change
export async function updateCrisis(req, res) {
  const { setClause, values } = buildSet(CRISIS_FIELDS, req.body);
  if (!setClause) {
    throw new AppError(400, 'NOTHING_TO_UPDATE', 'Send at least one field to change');
  }

  values.push(req.params.id, req.user.id);
  let rows;
  try {
    ({ rows } = await query(
      `UPDATE crises SET ${setClause}
       WHERE id = $${values.length - 1} AND user_id = $${values.length}
       RETURNING ${CRISIS_COLUMNS}`,
      values,
    ));
  } catch (err) {
    // e.g. only ended_at sent, earlier than the saved started_at
    if (err.code === CHECK_FAILED) {
      throw new AppError(400, 'INVALID_TIMES', 'ended_at cannot be before started_at');
    }
    throw err;
  }

  if (!rows[0]) throw new AppError(404, 'CRISIS_NOT_FOUND', 'Crisis not found');
  sendSuccess(res, { data: { crisis: rows[0] }, message: 'Crisis updated' });
}
