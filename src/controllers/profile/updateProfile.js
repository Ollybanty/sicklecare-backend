// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// PATCH /api/v1/profile
// Access: Logged in (any account type)
//
// Task: Edit biodata and the emergency contact. Only the fields sent change.
//
// Rules:
//   - Fields: full_name, date_of_birth, gender, phone, address, city, state,
//     emergency_contact_name, emergency_contact_relation, emergency_contact_email,
//     emergency_contact_phone.
//   - city matters: the crisis warning uses it for the weather. emergency_contact_email must be a
//     valid email: the crisis alert goes there.
//   - Build the SET list from the fields sent, with numbered params. UPDATE profiles ... WHERE
//     user_id = $n RETURNING *.
//
// Tables: profiles
// Spec: proposal feature 2
export async function updateProfile(req, res) {
  return notImplemented(res);
}
