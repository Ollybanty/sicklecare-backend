// to be handled by: Oladele Ogunyemi
import { query, withTransaction } from '../../config/db.js';
import { scoreRisk } from '../../services/riskService.js';
import { getCurrentWeather } from '../../services/weatherService.js';
import { trySendEmail } from '../../services/emailService.js';
import { crisisAlertMessage } from '../../services/riskEmails.js';
import { DISCLAIMER, RISK_LEVELS, RULES } from '../../utils/constants.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/crisis-risk  (Patient or caregiver)
// On a high risk, emails the emergency contact at most once every 24 hours
export async function getCrisisRisk(req, res) {
  const userId = req.user.id;

  const [profileResult, logsResult, crisisResult] = await Promise.all([
    query(
      `SELECT full_name, city, emergency_contact_name, emergency_contact_email
       FROM profiles WHERE user_id = $1`,
      [userId],
    ),
    // The 14 day window. The 48 hour symptoms are picked out of it below.
    query(
      `SELECT logged_at, pain_level, temperature_c, fatigue_level, water_intake_ml,
              high_stress, had_trauma, mosquito_bites
       FROM symptom_logs
       WHERE user_id = $1 AND logged_at >= now() - make_interval(days => $2)
       ORDER BY logged_at DESC`,
      [userId, RULES.RISK_ACTIVITY_DAYS],
    ),
    query(
      `SELECT EXISTS (
         SELECT 1 FROM crises
         WHERE user_id = $1 AND started_at >= now() - make_interval(days => $2)
       ) AS recent`,
      [userId, RULES.RECENT_CRISIS_DAYS],
    ),
  ]);
  const profile = profileResult.rows[0];

  const weather = await getCurrentWeather(profile.city);

  const activities = logsResult.rows;
  const since = Date.now() - RULES.RISK_WINDOW_HOURS * 60 * 60 * 1000;
  const symptoms = activities.filter((log) => log.logged_at.getTime() >= since);

  const risk = scoreRisk({
    symptoms,
    activities,
    recentCrisis: crisisResult.rows[0].recent,
    weather,
  });

  const isHigh = risk.level === RISK_LEVELS.HIGH;
  const hasContact = Boolean(profile.emergency_contact_email);

  const saved = await withTransaction(async (client) => {
    // Checks for the same user take turns, so two at once can't both send an alert
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [userId]);

    let alertNow = false;
    let alertedRecently = false;
    if (isHigh && hasContact) {
      const { rows } = await client.query(
        `SELECT EXISTS (
           SELECT 1 FROM risk_checks
           WHERE user_id = $1 AND contact_alerted
             AND created_at > now() - make_interval(hours => $2)
         ) AS recent`,
        [userId, RULES.EMERGENCY_ALERT_COOLDOWN_HOURS],
      );
      alertedRecently = rows[0].recent;
      alertNow = !alertedRecently;
    }

    // Stringify, or pg sends a JS array as a Postgres array instead of JSON
    const { rows } = await client.query(
      `INSERT INTO risk_checks (user_id, score, level, factors, weather, contact_alerted)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, created_at`,
      [
        userId,
        risk.score,
        risk.level,
        JSON.stringify(risk.factors),
        weather && JSON.stringify(weather),
        alertNow,
      ],
    );
    return { ...rows[0], alertNow, alertedRecently };
  });

  // After the transaction, so a slow email never holds the lock
  let contactAlerted = false;
  if (saved.alertNow) {
    contactAlerted = await trySendEmail(
      crisisAlertMessage({
        to: profile.emergency_contact_email,
        contactName: profile.emergency_contact_name,
        patientName: profile.full_name,
      }),
      { label: 'crisis alert', userId },
    );
    // So the next high check tries again
    if (!contactAlerted) {
      await query('UPDATE risk_checks SET contact_alerted = false WHERE id = $1', [saved.id]);
    }
  }

  sendSuccess(res, {
    data: {
      risk: {
        id: saved.id,
        checked_at: saved.created_at,
        level: risk.level,
        score: risk.score,
        factors: risk.factors,
        advice: risk.advice,
        weather,
        contact_alerted: contactAlerted,
        contact_alert_note: alertNote({ isHigh, hasContact, contactAlerted, saved }),
        disclaimer: DISCLAIMER,
      },
    },
  });
}

function alertNote({ isHigh, hasContact, contactAlerted, saved }) {
  if (!isHigh) return null;
  if (!hasContact) {
    return 'Add an emergency contact email to your profile so they can be alerted next time.';
  }
  if (saved.alertedRecently) {
    return 'Your emergency contact was already alerted in the last 24 hours.';
  }
  if (contactAlerted) return 'Your emergency contact has been emailed.';
  return 'We could not email your emergency contact. Please call them.';
}
