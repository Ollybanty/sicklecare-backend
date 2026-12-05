// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// DELETE /api/v1/medications/:id  (Patient or caregiver)
// Its doses go too. is_active false stops it but keeps the history.
export async function deleteMedication(req, res) {
  const { rowCount } = await query('DELETE FROM medications WHERE id = $1 AND user_id = $2', [
    req.params.id,
    req.user.id,
  ]);

  if (rowCount === 0) throw new AppError(404, 'MEDICATION_NOT_FOUND', 'Medication not found');
  sendSuccess(res, { message: 'Medication deleted' });
}
