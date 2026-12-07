// to be handled by: Orji Onyinyechi Lilian
import { query } from '../../config/db.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/donor-requests
// Access: Logged in
// Lists requests sent or received. Contact details only show once a request is accepted.
export async function listDonorRequests(req, res) {
  const role = req.query.role || 'received';
  const status = req.query.status || null;

  const { page, limit, offset } = getPagination(req.query);
  const userFilter = role === 'sent' ? 'dr.patient_id' : 'dr.donor_id';
  const otherSide = role === 'sent' ? 'dr.donor_id' : 'dr.patient_id';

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
         CASE WHEN dr.status = 'accepted' THEN p.full_name END AS contact_name,
         CASE WHEN dr.status = 'accepted' THEN p.phone END AS contact_phone,
         CASE WHEN dr.status = 'accepted' THEN u.email END AS contact_email
       FROM donor_requests dr
       JOIN users u ON u.id = ${otherSide}
       LEFT JOIN profiles p ON p.user_id = ${otherSide}
       ${filters}
       ORDER BY dr.created_at DESC
       LIMIT $3 OFFSET $4`,
      [req.user.id, status, limit, offset],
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
