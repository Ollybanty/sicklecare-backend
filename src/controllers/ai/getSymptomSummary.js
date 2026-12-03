// to be handled by: Oladele Ogunyemi
import { notImplemented } from '../../utils/notImplemented.js';

// POST /api/v1/ai/symptom-summary
// Access: Patient or caregiver
//
// Task: A plain language summary of recent symptoms to show a doctor, with general self care
//   tips.
//
// Rules:
//   - Body: days (optional, 7 to 30, default 14).
//   - Load the symptom logs and crises in that window. No logs: 400 NO_SYMPTOM_LOGS.
//   - Send only what the AI needs: dates, pain, temperature, fatigue, water, sleep, triggers.
//     Never the name, email, phone or address.
//   - groqJson in src/services/groqService.js. Ask for JSON like { "summary": "...", "patterns":
//     ["..."], "tips": ["..."] }, and tell it not to diagnose or change medication.
//   - groqJson already throws the right 503 errors. Return { summary, patterns, tips, period: {
//     from, to }, disclaimer }.
//   - Saves nothing.
//
// Tables: symptom_logs, crises
// Spec: proposal feature 12
export async function getSymptomSummary(req, res) {
  return notImplemented(res);
}
