// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { buildSummaryMessages, cleanSummary } from '../../services/aiSummaryService.js';
import { groqJson } from '../../services/groqService.js';
import { AppError } from '../../utils/AppError.js';
import { DISCLAIMER, RULES } from '../../utils/constants.js';
import { sendSuccess } from '../../utils/respond.js';

// YYYY-MM-DD in Lagos (en-CA gives that format)
const lagosDate = (date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(date);

// POST /api/v1/ai/symptom-summary  (Patient or caregiver)
// Saves nothing
export async function getSymptomSummary(req, res) {
  const userId = req.user.id;
  // req.body is undefined when no body is sent
  const days = req.body?.days ?? RULES.AI_SUMMARY_DEFAULT_DAYS;

  // The profile is never loaded, so personal details can't reach the AI
  const [logsResult, crisesResult] = await Promise.all([
    // Newest first, so the cap keeps the most recent logs
    query(
      `SELECT logged_at, pain_level, pain_locations, temperature_c, fatigue_level,
              water_intake_ml, sleep_hours, high_stress, had_trauma, mosquito_bites
       FROM symptom_logs
       WHERE user_id = $1 AND logged_at >= now() - make_interval(days => $2)
       ORDER BY logged_at DESC
       LIMIT $3`,
      [userId, days, RULES.AI_SUMMARY_MAX_LOGS],
    ),
    query(
      `SELECT started_at, ended_at, severity, triggers, hospital_care
       FROM crises
       WHERE user_id = $1 AND started_at >= now() - make_interval(days => $2)
       ORDER BY started_at`,
      [userId, days],
    ),
  ]);

  if (logsResult.rows.length === 0) {
    throw new AppError(
      400,
      'NO_SYMPTOM_LOGS',
      `There are no symptom logs in the last ${days} days. Log some symptoms first.`,
    );
  }

  // Oldest first reads as a timeline
  const logs = logsResult.rows.reverse();
  const crises = crisesResult.rows;

  const reply = await groqJson(buildSummaryMessages({ days, logs, crises }));
  const { summary, patterns, tips } = cleanSummary(reply);

  const now = new Date();
  sendSuccess(res, {
    data: {
      ai_summary: {
        summary,
        patterns,
        tips,
        period: { from: lagosDate(now - days * 24 * 60 * 60 * 1000), to: lagosDate(now) },
        logs_used: logs.length,
        crises_used: crises.length,
        disclaimer: DISCLAIMER,
      },
    },
  });
}
