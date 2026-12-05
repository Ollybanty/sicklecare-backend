// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// DELETE /api/v1/transfusions/:id  (Patient or caregiver)
export async function deleteTransfusion(req, res) {
  const { rowCount } = await query('DELETE FROM transfusions WHERE id = $1 AND user_id = $2', [
    req.params.id,
    req.user.id,
  ]);

  if (rowCount === 0) throw new AppError(404, 'TRANSFUSION_NOT_FOUND', 'Transfusion not found');
  sendSuccess(res, { message: 'Transfusion deleted' });
}
