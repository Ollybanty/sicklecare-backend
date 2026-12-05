// to be handled by: Orji Onyinyechi Lilian
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/donor-requests
// Access: Logged in (any account type)
//
// Task: Requests the user sent (as a patient) and received (as a donor).
//
// Rules:
//   - Query: role (sent or received, default received), status.
//   - Contact details appear only on accepted requests: the donor sees the patient's name and
//     phone, the patient sees the donor's. Use a CASE in the SELECT, or leave them out in the
//     code.
//
// Tables: donor_requests, profiles
// Spec: proposal feature 9
export async function listDonorRequests(req, res) {
  return notImplemented(res);
}
