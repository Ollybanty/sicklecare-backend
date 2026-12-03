// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/medications/doses
// Access: Patient or caregiver
//
// Task: Doses due on a day, with whether each was taken.
//
// Rules:
//   - Query: date (default today, in Africa/Lagos).
//   - JOIN medication_doses with medications to include the medication name and dose.
//   - Doses are created by the reminder job when they fall due, so today's later doses are not in
//     the list yet. That's fine for the MVP.
//
// Tables: medication_doses, medications
// Spec: proposal feature 11
export async function listDoses(req, res) {
  return notImplemented(res);
}
