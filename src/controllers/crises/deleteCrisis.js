// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// DELETE /api/v1/crises/:id  (Patient or caregiver)
export async function deleteCrisis(req, res) {
  const { rowCount } = await query('DELETE FROM crises WHERE id = $1 AND user_id = $2', [
    req.params.id,
    req.user.id,
  ]);

  if (rowCount === 0) throw new AppError(404, 'CRISIS_NOT_FOUND', 'Crisis not found');
  sendSuccess(res, { message: 'Crisis deleted' });
}
