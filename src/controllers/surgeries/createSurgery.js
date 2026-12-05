// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { SURGERY_COLUMNS } from '../../services/medicalHistoryService.js';
import { sendSuccess } from '../../utils/respond.js';

// POST /api/v1/surgeries  (Patient or caregiver)
// Body: procedure_name, hospital, surgery_date, notes. Same pattern as createAdmission.js.
export async function createSurgery(req, res) {
  const b = req.body;
  const { rows } = await query(
    `INSERT INTO surgeries (user_id, procedure_name, hospital, surgery_date, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${SURGERY_COLUMNS}`,
    [req.user.id, b.procedure_name, b.hospital ?? null, b.surgery_date, b.notes ?? null],
  );

  sendSuccess(res, { status: 201, data: { surgery: rows[0] }, message: 'Surgery saved' });
}
