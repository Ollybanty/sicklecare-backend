// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { CRISIS_COLUMNS, CRISIS_FIELDS } from '../../services/trackingService.js';
import { buildInsert } from '../../utils/sql.js';
import { sendSuccess } from '../../utils/respond.js';

// POST /api/v1/crises  (Patient or caregiver)
// Body: started_at and severity (required), ended_at, triggers, treatment, hospital_care, notes
export async function createCrisis(req, res) {
  const { columns, placeholders, values } = buildInsert(CRISIS_FIELDS, req.body, 2);

  const { rows } = await query(
    `INSERT INTO crises (user_id, ${columns})
     VALUES ($1, ${placeholders})
     RETURNING ${CRISIS_COLUMNS}`,
    [req.user.id, ...values],
  );

  sendSuccess(res, { status: 201, data: { crisis: rows[0] }, message: 'Crisis saved' });
}
