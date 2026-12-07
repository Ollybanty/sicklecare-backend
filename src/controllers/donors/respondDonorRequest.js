// to be handled by: Orji Onyinyechi Lilian
import { withTransaction } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { DONOR_REQUEST_STATUS } from '../../utils/constants.js';
import { trySendEmail } from '../../services/emailService.js';
import { escapeHtml, layout } from '../../services/authEmails.js';
import { sendSuccess } from '../../utils/respond.js';

// PATCH /api/v1/donor-requests/:id
// Access: Donor (accept/decline) or requesting patient (cancel).
export async function respondDonorRequest(req, res) {
  const { action } = req.body;
  const userId = req.user.id;

  if (!['accept', 'decline', 'cancel'].includes(action)) {
    throw new AppError(400, 'INVALID_REQUEST_ACTION', 'action must be accept, decline or cancel');
  }

  const result = await withTransaction(async (client) => {
    const requestResult = await client.query(
      `SELECT
         dr.*,
         pu.email AS patient_email,
         du.email AS donor_email,
         pp.full_name AS patient_name,
         pp.phone AS patient_phone,
         dp.full_name AS donor_name,
         dp.phone AS donor_phone
       FROM donor_requests dr
       JOIN users pu ON pu.id = dr.patient_id
       JOIN users du ON du.id = dr.donor_id
       LEFT JOIN profiles pp ON pp.user_id = dr.patient_id
       LEFT JOIN profiles dp ON dp.user_id = dr.donor_id
       WHERE dr.id = $1
         AND (dr.patient_id = $2 OR dr.donor_id = $2)
       FOR UPDATE OF dr`,
      [req.params.id, userId],
    );

    if (requestResult.rows.length === 0) {
      throw new AppError(404, 'REQUEST_NOT_FOUND', 'Donor request not found');
    }

    const request = requestResult.rows[0];

    if ((action === 'accept' || action === 'decline') && request.donor_id !== userId) {
      throw new AppError(404, 'REQUEST_NOT_FOUND', 'Donor request not found');
    }

    if (action === 'cancel' && request.patient_id !== userId) {
      throw new AppError(404, 'REQUEST_NOT_FOUND', 'Donor request not found');
    }

    if (request.status !== DONOR_REQUEST_STATUS.PENDING) {
      throw new AppError(
        409,
        'REQUEST_ALREADY_CLOSED',
        'This donor request has already been responded to',
      );
    }

    const newStatus = {
      accept: DONOR_REQUEST_STATUS.ACCEPTED,
      decline: DONOR_REQUEST_STATUS.DECLINED,
      cancel: DONOR_REQUEST_STATUS.CANCELLED,
    }[action];

    const updateResult = await client.query(
      `UPDATE donor_requests
       SET status = $1, responded_at = now()
       WHERE id = $2 AND status = $3
       RETURNING id, patient_id, donor_id, blood_group, hospital,
                 city, needed_by, message, status, responded_at, created_at, updated_at`,
      [newStatus, request.id, DONOR_REQUEST_STATUS.PENDING],
    );

    if (updateResult.rows.length === 0) {
      throw new AppError(
        409,
        'REQUEST_ALREADY_CLOSED',
        'This donor request has already been responded to',
      );
    }

    return { request: updateResult.rows[0], details: request };
  });

  const { details } = result;

  if (action === 'accept') {
    await Promise.all([
      trySendEmail(
        {
          to: details.patient_email,
          subject: 'Your blood donor request was accepted',
          text: `Hello ${details.patient_name || 'there'},

Your blood donor request has been accepted.

Donor: ${details.donor_name || 'Donor'}
Phone: ${details.donor_phone || 'Not provided'}

Please contact the donor to coordinate.

SickleCare`,
          html: layout(
            'Donor request accepted',
            `<p>Hello ${escapeHtml(details.patient_name || 'there')},</p>
             <p>Your blood donor request has been accepted.</p>
             <p><strong>Donor:</strong> ${escapeHtml(details.donor_name || 'Donor')}</p>
             <p><strong>Phone:</strong> ${escapeHtml(details.donor_phone || 'Not provided')}</p>
             <p>Please contact the donor to coordinate.</p>`,
            'SickleCare donor network',
          ),
        },
        { label: 'donor request accepted - patient', userId: details.patient_id },
      ),
      trySendEmail(
        {
          to: details.donor_email,
          subject: 'You accepted a blood donation request',
          text: `Hello ${details.donor_name || 'there'},

You accepted a blood donation request.

Patient: ${details.patient_name || 'Patient'}
Phone: ${details.patient_phone || 'Not provided'}
Hospital: ${details.hospital}

Please contact the patient to coordinate.

SickleCare`,
          html: layout(
            'Request acceptance confirmation',
            `<p>Hello ${escapeHtml(details.donor_name || 'there')},</p>
             <p>You accepted a blood donation request.</p>
             <p><strong>Patient:</strong> ${escapeHtml(details.patient_name || 'Patient')}</p>
             <p><strong>Phone:</strong> ${escapeHtml(details.patient_phone || 'Not provided')}</p>
             <p><strong>Hospital:</strong> ${escapeHtml(details.hospital)}</p>
             <p>Please contact the patient to coordinate.</p>`,
            'Thank you for supporting the SickleCare donor network',
          ),
        },
        { label: 'donor request accepted - donor', userId: details.donor_id },
      ),
    ]);
  } else if (action === 'decline') {
    await trySendEmail(
      {
        to: details.patient_email,
        subject: 'Update on your blood donor request',
        text: `Hello ${details.patient_name || 'there'},

Unfortunately, this donor is unable to help with your request. Please search for another available donor.

SickleCare`,
        html: layout(
          'Donor request update',
          `<p>Hello ${escapeHtml(details.patient_name || 'there')},</p>
           <p>Unfortunately, this donor is unable to help with your request.</p>
           <p>Please search for another available donor.</p>`,
          'SickleCare donor network',
        ),
      },
      { label: 'donor request declined', userId: details.patient_id },
    );
  }

  return sendSuccess(res, {
    data: { donor_request: result.request },
    message: `Donor request ${action}ed successfully`,
  });
}
