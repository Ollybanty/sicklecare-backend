// to be handled by: Orji Onyinyechi Lilian
import { withTransaction } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { DONOR_REQUEST_STATUS } from '../../utils/constants.js';
import { trySendEmail } from '../../services/emailService.js';
import {
  requestAcceptedMessage,
  requestDeclinedMessage,
  youAcceptedMessage,
} from '../../services/donorEmails.js';
import { sendSuccess } from '../../utils/respond.js';

// The new status, and who may take each action
const ACTIONS = {
  accept: { status: DONOR_REQUEST_STATUS.ACCEPTED, by: 'donor_id', done: 'accepted' },
  decline: { status: DONOR_REQUEST_STATUS.DECLINED, by: 'donor_id', done: 'declined' },
  cancel: { status: DONOR_REQUEST_STATUS.CANCELLED, by: 'patient_id', done: 'cancelled' },
};

const notFound = () => new AppError(404, 'REQUEST_NOT_FOUND', 'Donor request not found');

// PATCH /api/v1/donor-requests/:id
// Access: Donor (accept or decline) or the requesting patient (cancel).
export async function respondDonorRequest(req, res) {
  const action = ACTIONS[req.body.action];
  const userId = req.user.id;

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

    const request = requestResult.rows[0];
    // The wrong party gets a 404 too, so nothing is revealed
    if (!request || request[action.by] !== userId) throw notFound();

    if (request.status !== DONOR_REQUEST_STATUS.PENDING) {
      throw new AppError(
        409,
        'REQUEST_ALREADY_CLOSED',
        'This donor request has already been responded to',
      );
    }

    const updateResult = await client.query(
      `UPDATE donor_requests
       SET status = $1, responded_at = now()
       WHERE id = $2
       RETURNING id, patient_id, donor_id, blood_group, hospital,
                 city, needed_by, message, status, responded_at, created_at, updated_at`,
      [action.status, request.id],
    );

    return { request: updateResult.rows[0], details: request };
  });

  const { details } = result;
  const patient = {
    name: details.patient_name || 'Patient',
    phone: details.patient_phone,
    email: details.patient_email,
  };
  const donor = {
    name: details.donor_name || 'Donor',
    phone: details.donor_phone,
    email: details.donor_email,
  };

  // After the transaction, so a failed email can't undo the response
  if (req.body.action === 'accept') {
    await Promise.all([
      trySendEmail(
        requestAcceptedMessage({ to: patient.email, patientName: patient.name, donor }),
        { label: 'donor request accepted, to the patient', userId: details.patient_id },
      ),
      trySendEmail(
        youAcceptedMessage({
          to: donor.email,
          donorName: donor.name,
          patient,
          hospital: details.hospital,
        }),
        { label: 'donor request accepted, to the donor', userId: details.donor_id },
      ),
    ]);
  } else if (req.body.action === 'decline') {
    await trySendEmail(requestDeclinedMessage({ to: patient.email, patientName: patient.name }), {
      label: 'donor request declined',
      userId: details.patient_id,
    });
  }

  return sendSuccess(res, {
    data: { donor_request: result.request },
    message: `Donor request ${action.done}`,
  });
}
