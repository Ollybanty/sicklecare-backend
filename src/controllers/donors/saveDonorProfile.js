// Save Donor Profile handled by: Orji Onyinyechi Lilian
import { query } from '../../config/db.js';
import { sendSuccess } from '../../utils/respond.js';

// PUT /api/v1/donors/me
// Access: Logged in (any account type)
//
// Task: Join the donor network, or update donor details.
//
// Rules:
//   - Body: blood_group, city, state, is_available, last_donated_on.
//   - Upsert using user_id.
//
// Tables: donors
// Spec: proposal feature 9
export async function saveDonorProfile(req, res) {
  const { blood_group, city, state = null, is_available = true, last_donated_on = null } = req.body;

  const { rows } = await query(
    `INSERT INTO donors
       (user_id, blood_group, city, state, is_available, last_donated_on)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (user_id) DO UPDATE SET
       blood_group = EXCLUDED.blood_group,
       city = EXCLUDED.city,
       state = EXCLUDED.state,
       is_available = EXCLUDED.is_available,
       last_donated_on = EXCLUDED.last_donated_on
     RETURNING user_id, blood_group, city, state,
               is_available, last_donated_on, created_at, updated_at`,
    [req.user.id, blood_group, city, state, is_available, last_donated_on],
  );

  return sendSuccess(res, {
    status: 200,
    data: { donor: rows[0] },
    message: 'Donor profile saved successfully',
  });
}
