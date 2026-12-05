// to be handled by: Orji Onyinyechi Lilian
import { notImplemented } from '../../utils/notImplemented.js';

// PATCH /api/v1/donor-requests/:id
// Access: Logged in (any account type)
//
// Task: The donor accepts or declines, or the patient cancels.
//
// Rules:
//   - Body: action (accept, decline or cancel). accept and decline: only the donor. cancel: only
//     the patient. Anyone else: 404 REQUEST_NOT_FOUND.
//   - Only pending requests can change: UPDATE ... WHERE id = $1 AND status = 'pending' RETURNING
//     *. No row back: 409 REQUEST_ALREADY_CLOSED.
//   - Set responded_at = now().
//   - On accept: email the patient the donor's name and phone, and the donor the patient's name,
//     phone and hospital. That's the only time contact details are shared.
//   - On decline: email the patient that this donor can't help, and to try another.
//
// Tables: donor_requests, profiles, users
// Spec: proposal feature 9, section 10
export async function respondDonorRequest(req, res) {
  return notImplemented(res);
}
