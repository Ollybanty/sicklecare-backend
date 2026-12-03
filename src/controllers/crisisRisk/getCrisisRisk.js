// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// GET /api/v1/crisis-risk
// Access: Patient or caregiver
//
// Task: Work out the user's crisis risk now, save it, and alert the emergency contact on a high
//   risk.
//
// Rules:
//   - Load symptom_logs from the last RULES.RISK_WINDOW_HOURS, whether a crisis started in the
//     last 3 weeks, and the weather for profiles.city (getCurrentWeather).
//   - scoreRisk({ symptoms, recentCrisis, weather }) in src/services/riskService.js does the
//     scoring. Keep the rules there, not here.
//   - INSERT INTO risk_checks (user_id, score, level, factors, weather, contact_alerted). Pass
//     factors with JSON.stringify for the jsonb column.
//   - High risk: email the emergency contact with trySendEmail, unless a risk_checks row with
//     contact_alerted = true exists in the last RULES.EMERGENCY_ALERT_COOLDOWN_HOURS. No
//     emergency contact email: skip, and say so in the reply.
//   - Return { level, score, factors, advice, weather, contact_alerted, disclaimer }. The
//     disclaimer is the one in proposal section 12.
//
// Tables: symptom_logs, crises, profiles, risk_checks
// Spec: proposal feature 6, section 7
export async function getCrisisRisk(req, res) {
  return notImplemented(res);
}
