// to be handled by: Orji Onyinyechi Lilian
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/donors/:id/requests
// Access: Patient or caregiver
//
// Task: Ask one donor for blood. The donor gets an email without the patient's contact details.
//
// Rules:
//   - Body: hospital, city, needed_by, message. :id is the donor's user_id.
//   - The donor must exist and be available, else 404 DONOR_NOT_FOUND.
//   - At most RULES.DONOR_REQUESTS_PER_DAY requests a day per patient: COUNT(*) WHERE patient_id
//     = $1 AND created_at > now() - interval '1 day'. Over: 429 REQUEST_LIMIT_REACHED.
//   - A second pending request to the same donor fails on donor_requests_one_pending: catch it
//     (err.code 23505) and return 409 REQUEST_ALREADY_PENDING.
//   - Email the donor: blood group needed, hospital, city, date, and to log in to accept or
//     decline.
//
// Tables: donors, donor_requests, users
// Spec: proposal feature 9
export async function requestDonor(req, res) {
  return notImplemented(res);
}
