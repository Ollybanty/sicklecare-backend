// to be handled by: Orji Onyinyechi Lilian
import { query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { DONOR_REQUEST_STATUS } from '../../utils/constants.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/donor-requests
// Access: Logged in
// Lists requests sent or received by the authenticated user.
export async function listDonorRequests(req, res) {
  const role = req.query.role || 'received';
  const status = req.query.status || null;

  if (!['sent', 'received'].includes(role)) {
    throw new AppError(400, 'INVALID_REQUEST_ROLE', 'role must be sent or received');
  }

  if (status && !Object.values(DONOR_REQUEST_STATUS).includes(status)) {
    throw new AppError(400, 'INVALID_REQUEST_STATUS', 'Invalid donor request status');
  }

  const { page, limit, offset } = getPagination(req.query);
  const userFilter = role === 'sent' ? 'dr.patient_id' : 'dr.donor_id';

  const filters = `
    WHERE ${userFilter} = $1
      AND ($2::text IS NULL OR dr.status = $2)
  `;

  const [list, count] = await Promise.all([
    query(
      `SELECT
         dr.id, dr.patient_id, dr.donor_id, dr.blood_group,
         dr.hospital, dr.city, dr.needed_by, dr.message,
         dr.status, dr.responded_at, dr.created_at, dr.updated_at,
         CASE WHEN dr.status = 'accepted' THEN p.full_name ELSE NULL END AS contact_name,
         CASE WHEN dr.status = 'accepted' THEN p.phone ELSE NULL END AS contact_phone
       FROM donor_requests dr
       LEFT JOIN profiles p
         ON p.user_id = CASE
           WHEN $3 = 'sent' THEN dr.donor_id
           ELSE dr.patient_id
         END
       ${filters}
       ORDER BY dr.created_at DESC
       LIMIT $4 OFFSET $5`,
      [req.user.id, status, role, limit, offset],
    ),
    query(
      `SELECT count(*) AS total
       FROM donor_requests dr
       ${filters}`,
      [req.user.id, status],
    ),
  ]);

  return sendSuccess(res, {
    data: { donor_requests: list.rows },
    pagination: paginationMeta({ page, limit }, count.rows[0].total),
    message: 'Donor requests retrieved successfully',
  });
}
