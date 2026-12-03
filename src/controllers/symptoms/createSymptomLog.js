// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/symptoms
// Access: Patient or caregiver
//
// Task: Save a new symptom log record for the user.
//
// Rules:
//   - Body: logged_at, pain_level, pain_locations, temperature_c, fatigue_level, water_intake_ml,
//     sleep_hours, high_stress, had_trauma, mosquito_bites, notes. Required: pain_level.
//   - Add express-validator rules in src/validators/ and put them in the route before validate.
//   - INSERT INTO symptom_logs (user_id, ...) VALUES ($1, ...) RETURNING *. user_id always comes
//     from req.user.id, never from the body.
//   - Return 201 with the new row.
//   - logged_at defaults to now() in the table. It may be sent for a past time, but not in the
//     future.
//
// Tables: symptom_logs
// Spec: proposal feature 5
export async function createSymptomLog(req, res) {
  return notImplemented(res);
}
