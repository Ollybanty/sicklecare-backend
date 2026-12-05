// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// DELETE /api/v1/admissions/:id  (Patient or caregiver)
export async function deleteAdmission(req, res) {
  const { rowCount } = await query('DELETE FROM admissions WHERE id = $1 AND user_id = $2', [
    req.params.id,
    req.user.id,
  ]);

  if (rowCount === 0) throw new AppError(404, 'ADMISSION_NOT_FOUND', 'Admission not found');
  sendSuccess(res, { message: 'Admission deleted' });
}
