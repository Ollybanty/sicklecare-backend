// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { DOSE_COLUMNS } from '../../services/scheduleService.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/respond.js';

// PATCH /api/v1/medications/doses/:id  (Patient or caregiver)
export async function markDoseTaken(req, res) {
  // COALESCE keeps the first taken_at. The WITH lets the reply join the medication.
  const { rows } = await query(
    `WITH updated AS (
       UPDATE medication_doses
       SET taken_at = CASE WHEN $3 THEN COALESCE(taken_at, now()) ELSE NULL END
       WHERE id = $1 AND user_id = $2
       RETURNING *
     )
     SELECT ${DOSE_COLUMNS}
     FROM updated d
     JOIN medications m ON m.id = d.medication_id`,
    [req.params.id, req.user.id, req.body.taken],
  );

  if (!rows[0]) throw new AppError(404, 'DOSE_NOT_FOUND', 'Dose not found');
  sendSuccess(res, {
    data: { dose: rows[0] },
    message: req.body.taken ? 'Dose marked as taken' : 'Dose marked as not taken',
  });
}
