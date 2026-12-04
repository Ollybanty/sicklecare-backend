// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { TRANSFUSION_COLUMNS } from '../../services/medicalHistoryService.js';
import { sendSuccess } from '../../utils/respond.js';

// POST /api/v1/transfusions  (Patient or caregiver)
// Body: transfused_on, hospital, units, reason, reactions. Same pattern as createAdmission.js.
export async function createTransfusion(req, res) {
  const b = req.body;
  const { rows } = await query(
    `INSERT INTO transfusions (user_id, transfused_on, hospital, units, reason, reactions)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${TRANSFUSION_COLUMNS}`,
    [
      req.user.id,
      b.transfused_on,
      b.hospital ?? null,
      b.units ?? 1,
      b.reason ?? null,
      b.reactions ?? null,
    ],
  );

  sendSuccess(res, { status: 201, data: { transfusion: rows[0] }, message: 'Transfusion saved' });
}
