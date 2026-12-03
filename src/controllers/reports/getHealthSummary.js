// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/reports/health-summary
// Access: Patient or caregiver
//
// Task: One summary of the user's health to show or send to a doctor.
//
// Rules:
//   - Return { profile, health_info, admissions, surgeries, transfusions (last 10 each), crises:
//     { last_90_days, total, severe }, recent_symptoms (last 14 days, averages of pain and
//     temperature), generated_at }.
//   - Run the queries together with Promise.all, since none depends on another.
//   - Good place to practise aggregate SQL: COUNT(*), AVG(pain_level), FILTER (WHERE severity =
//     'severe'), and date_trunc for per week numbers.
//   - Optional: ?format=pdf later. JSON is enough for the MVP.
//
// Tables: profiles, health_info, admissions, surgeries, transfusions, crises, symptom_logs
// Spec: proposal feature 14
export async function getHealthSummary(req, res) {
  return notImplemented(res);
}
