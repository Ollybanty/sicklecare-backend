import { query } from '../config/db.js';
import { PROFILE_COLUMNS, HEALTH_INFO_COLUMNS } from './profileService.js';
import {
  ADMISSION_COLUMNS,
  SURGERY_COLUMNS,
  TRANSFUSION_COLUMNS,
} from './medicalHistoryService.js';

// The parts of GET /reports/health-summary, one query each

export const RECENT_LIMIT = 10;
export const CRISIS_DAYS = 90; // the last_90_days count below
export const SYMPTOM_DAYS = 14;
export const SYMPTOM_WEEKS = 8;

export async function getProfile(userId) {
  const { rows } = await query(`SELECT ${PROFILE_COLUMNS} FROM profiles WHERE user_id = $1`, [
    userId,
  ]);
  return rows[0];
}

export async function getHealthInfo(userId) {
  const { rows } = await query(
    `SELECT ${HEALTH_INFO_COLUMNS} FROM health_info WHERE user_id = $1`,
    [userId],
  );
  return rows[0] ?? null;
}

// The newest records from one table. Table and column names are ours, never the client's.
async function recent(table, columns, orderBy, userId) {
  const { rows } = await query(
    `SELECT ${columns} FROM ${table}
     WHERE user_id = $1
     ORDER BY ${orderBy} DESC, created_at DESC
     LIMIT $2`,
    [userId, RECENT_LIMIT],
  );
  return rows;
}

export const recentAdmissions = (userId) =>
  recent('admissions', ADMISSION_COLUMNS, 'admitted_on', userId);
export const recentSurgeries = (userId) =>
  recent('surgeries', SURGERY_COLUMNS, 'surgery_date', userId);
export const recentTransfusions = (userId) =>
  recent('transfusions', TRANSFUSION_COLUMNS, 'transfused_on', userId);

// All the medical history totals in one query. COALESCE turns an empty sum into 0.
export async function historyTotals(userId) {
  const { rows } = await query(
    `SELECT
       (SELECT count(*) FROM admissions WHERE user_id = $1) AS admissions,
       (SELECT count(*) FROM surgeries WHERE user_id = $1) AS surgeries,
       (SELECT count(*) FROM transfusions WHERE user_id = $1) AS transfusions,
       (SELECT COALESCE(sum(units), 0) FROM transfusions WHERE user_id = $1) AS transfusion_units`,
    [userId],
  );
  return rows[0];
}

// Several crisis counts in one pass, using FILTER
export async function crisisStats(userId) {
  const { rows } = await query(
    `SELECT
       count(*) AS total,
       count(*) FILTER (WHERE started_at >= now() - make_interval(days => $2)) AS last_90_days,
       count(*) FILTER (WHERE severity = 'severe') AS severe,
       count(*) FILTER (WHERE hospital_care) AS needed_hospital_care,
       max(started_at) AS last_crisis_at
     FROM crises
     WHERE user_id = $1`,
    [userId, CRISIS_DAYS],
  );
  return rows[0];
}

// Averages and highest values over the last 14 days. No logs gives count 0 and NULLs.
export async function symptomStats(userId) {
  const { rows } = await query(
    `SELECT
       count(*) AS entries,
       round(avg(pain_level), 1) AS avg_pain,
       max(pain_level) AS max_pain,
       round(avg(temperature_c), 1) AS avg_temperature_c,
       max(temperature_c) AS max_temperature_c,
       round(avg(water_intake_ml)) AS avg_water_intake_ml
     FROM symptom_logs
     WHERE user_id = $1 AND logged_at >= now() - make_interval(days => $2)`,
    [userId, SYMPTOM_DAYS],
  );
  return rows[0];
}

// Pain per week (starting Monday, Lagos time) for the last 8 weeks. Empty weeks are left out.
export async function weeklySymptoms(userId) {
  const { rows } = await query(
    `SELECT
       date_trunc('week', logged_at AT TIME ZONE 'Africa/Lagos')::date AS week_start,
       count(*) AS entries,
       round(avg(pain_level), 1) AS avg_pain,
       max(pain_level) AS max_pain
     FROM symptom_logs
     WHERE user_id = $1 AND logged_at >= now() - make_interval(weeks => $2)
     GROUP BY week_start
     ORDER BY week_start`,
    [userId, SYMPTOM_WEEKS],
  );
  return rows;
}
