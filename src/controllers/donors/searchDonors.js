
// to be handled by: Orji Onyinyechi Lilian
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { COMPATIBLE_DONORS } from '../../utils/constants.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/donors/search
// Access: Patient or caregiver
// Searches for available, compatible donors in the patient's city.
export async function searchDonors(req, res) {
  const { blood_group: requestedBloodGroup, city: requestedCity } = req.query;
  const { page, limit, offset } = getPagination(req.query);

  // Use supplied search criteria, falling back to the patient's saved details.
  const { rows: criteriaRows } = await query(
    `SELECT
       COALESCE($1::text, hi.blood_group) AS blood_group,
       COALESCE($2::text, p.city) AS city
     FROM (SELECT $3::uuid AS user_id) AS search_user
     LEFT JOIN health_info hi ON hi.user_id = search_user.user_id
     LEFT JOIN profiles p ON p.user_id = search_user.user_id`,
    [requestedBloodGroup || null, requestedCity || null, req.user.id],
  );

  const { blood_group, city } = criteriaRows[0];

  if (!blood_group) {
    throw new AppError(
      400,
      'BLOOD_GROUP_REQUIRED',
      'Provide a blood group or save one in your health information',
    );
  }

  if (!city) {
    throw new AppError(400, 'CITY_REQUIRED', 'Provide a city or save one in your profile');
  }

  const compatibleGroups = COMPATIBLE_DONORS[blood_group];

  const filters = `
    WHERE d.is_available = true
      AND d.blood_group = ANY($1)
      AND lower(d.city) = lower($2)
      AND d.user_id <> $3
      AND (
        d.last_donated_on IS NULL
        OR d.last_donated_on <= CURRENT_DATE - INTERVAL '3 months'
      )
  `;

  const [list, count] = await Promise.all([
    query(
      `SELECT d.user_id, d.blood_group, d.city, d.state, d.last_donated_on
       FROM donors d
       ${filters}
       ORDER BY d.created_at DESC, d.user_id
       LIMIT $4 OFFSET $5`,
      [compatibleGroups, city, req.user.id, limit, offset],
    ),
    query(
      `SELECT count(*) AS total
       FROM donors d
       ${filters}`,
      [compatibleGroups, city, req.user.id],
    ),
  ]);

  return sendSuccess(res, {
    data: { donors: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
    message: 'Compatible donors retrieved successfully',
  });
}
