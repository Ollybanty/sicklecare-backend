// to be handled by: Orji Onyinyechi Lilian
import { withTransaction } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { RULES } from '../../utils/constants.js';
import { sendSuccess } from '../../utils/respond.js';
import { trySendEmail } from '../../services/emailService.js';
import { donorRequestMessage } from '../../services/donorEmails.js';

// POST /api/v1/donors/:id/requests
// Access: Patient or caregiver
// Creates a blood donor request and notifies the donor.
export async function requestDonor(req, res) {
  const { hospital, city, needed_by, message = null } = req.body;
  const donorId = req.params.id;
  const patientId = req.user.id;

  const request = await withTransaction(async (client) => {
    // Confirm that the selected donor exists and is available.
    const donorResult = await client.query(
      `SELECT d.user_id, u.email
       FROM donors d
       JOIN users u ON u.id = d.user_id
       WHERE d.user_id = $1
         AND d.is_available = true
         AND d.user_id <> $2`,
      [donorId, patientId],
    );

    if (donorResult.rows.length === 0) {
      throw new AppError(404, 'DONOR_NOT_FOUND', 'This donor is unavailable');
    }

    // Retrieve the patient's blood group for the request.
    const healthResult = await client.query(
      `SELECT blood_group
       FROM health_info
       WHERE user_id = $1`,
      [patientId],
    );

    const bloodGroup = healthResult.rows[0]?.blood_group;

    if (!bloodGroup) {
      throw new AppError(
        400,
        'BLOOD_GROUP_REQUIRED',
        'Save your blood group in your health information before requesting a donor',
      );
    }

    // Serialize requests from this patient to enforce the rolling 24-hour limit.
    await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [patientId]);

    const countResult = await client.query(
      `SELECT count(*) AS total
       FROM donor_requests
       WHERE patient_id = $1
         AND created_at > now() - INTERVAL '1 day'`,
      [patientId],
    );

    if (Number(countResult.rows[0].total) >= RULES.DONOR_REQUESTS_PER_DAY) {
      throw new AppError(
        429,
        'REQUEST_LIMIT_REACHED',
        'You have reached the daily donor request limit',
      );
    }

    // Create the donor request.
    const insertResult = await client.query(
      `INSERT INTO donor_requests
         (patient_id, donor_id, blood_group, hospital, city, needed_by, message)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, patient_id, donor_id, blood_group, hospital,
                 city, needed_by, message, status, created_at`,
      [patientId, donorId, bloodGroup, hospital, city, needed_by, message],
    );

    return {
      request: insertResult.rows[0],
      donorEmail: donorResult.rows[0].email,
    };
  }).catch((err) => {
    if (err.code === '23505' && err.constraint === 'donor_requests_one_pending') {
      throw new AppError(
        409,
        'REQUEST_ALREADY_PENDING',
        'You already have a pending request to this donor',
      );
    }
    throw err;
  });

  // Email failure must not undo the successfully created request.
  await trySendEmail(
    donorRequestMessage({
      to: request.donorEmail,
      bloodGroup: request.request.blood_group,
      hospital,
      city,
      neededBy: request.request.needed_by,
    }),
    { label: 'donor request', userId: donorId },
  );

  return sendSuccess(res, {
    status: 201,
    data: { donor_request: request.request },
    message: 'Donor request submitted successfully',
  });
}
