// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { ADMISSION_COLUMNS } from '../../services/medicalHistoryService.js';
import { sendSuccess } from '../../utils/respond.js';

// POST /api/v1/admissions  (Patient or caregiver)
// Body: hospital, reason, admitted_on (required), discharged_on, notes
export async function createAdmission(req, res) {
  const b = req.body;

  // user_id comes from the token, never the body
  const { rows } = await query(
    `INSERT INTO admissions (user_id, hospital, reason, admitted_on, discharged_on, notes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${ADMISSION_COLUMNS}`,
    [req.user.id, b.hospital, b.reason, b.admitted_on, b.discharged_on ?? null, b.notes ?? null],
  );

  sendSuccess(res, { status: 201, data: { admission: rows[0] }, message: 'Admission saved' });
}
