// to be handled by: Oladele Ogunyemi
import { AppError } from '../utils/AppError.js';

// What the AI symptom summary sends to Groq, and how its reply is checked

// "2026-12-04 08:30" in Lagos time
const lagosFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Lagos',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
export const lagosDateTime = (date) => lagosFormat.format(date).replace(', ', ' ');

// Drops null, false and empty lists to save tokens
const compact = (obj) =>
  Object.fromEntries(
    Object.entries(obj).filter(
      ([, value]) =>
        value !== null &&
        value !== undefined &&
        value !== false &&
        !(Array.isArray(value) && value.length === 0),
    ),
  );

// Fields picked by name. notes and treatment are left out, since free text could hold
// personal details.
export const toAiLog = (log) =>
  compact({
    time: lagosDateTime(log.logged_at),
    pain: log.pain_level,
    pain_locations: log.pain_locations,
    temperature_c: log.temperature_c,
    fatigue: log.fatigue_level,
    water_ml: log.water_intake_ml,
    sleep_hours: log.sleep_hours,
    high_stress: log.high_stress,
    trauma: log.had_trauma,
    mosquito_bites: log.mosquito_bites,
  });

export const toAiCrisis = (crisis) =>
  compact({
    started: lagosDateTime(crisis.started_at),
    ended: crisis.ended_at ? lagosDateTime(crisis.ended_at) : 'still going',
    severity: crisis.severity,
    triggers: crisis.triggers,
    hospital_care: crisis.hospital_care,
  });

// Rules in the system message, data in the user one, so logged text can't change the rules
const SYSTEM_PROMPT = `You help people living with sickle cell disease understand their own symptom logs, so they can talk them through with their doctor. Write in plain, warm English that someone with no medical training can follow, and speak to the user as "you".

Rules:
- Only describe what the logs show. Do not diagnose anything, and never suggest starting, stopping or changing a medication or dose.
- Pain and fatigue are on a 0 to 10 scale. Temperature is in °C. Times are Lagos time. Write dates the way people say them, like "27 November". A field that is missing was not recorded, so don't treat it as normal or as a problem.
- If any log shows a temperature of 38°C or more, or pain of 7 or more, say clearly that they should contact their doctor or go to a hospital if it happens again or hasn't settled.
- Tips must be general self care for sickle cell disease, such as drinking enough water, resting, keeping warm and avoiding known triggers.

Reply with JSON only, in exactly this shape:
{"summary": "3 to 5 sentences", "patterns": ["up to 5 short points"], "tips": ["up to 5 short tips"]}`;

export function buildSummaryMessages({ days, logs, crises }) {
  const data = {
    period_days: days,
    symptom_logs: logs.map(toAiLog),
    crises: crises.map(toAiCrisis),
  };
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: JSON.stringify(data) },
  ];
}

const MAX_ITEMS = 5;
const MAX_ITEM_LENGTH = 300;
const MAX_SUMMARY_LENGTH = 2000;

const cleanList = (value) =>
  (Array.isArray(value) ? value : [])
    .filter((item) => typeof item === 'string' && item.trim())
    .map((item) => item.trim().slice(0, MAX_ITEM_LENGTH))
    .slice(0, MAX_ITEMS);

// Never pass the AI's reply straight through. Keep only the expected fields and types.
export function cleanSummary(reply) {
  const summary = typeof reply?.summary === 'string' ? reply.summary.trim() : '';
  if (!summary) {
    throw new AppError(503, 'AI_UNAVAILABLE', "The AI couldn't answer right now. Try again soon");
  }
  return {
    summary: summary.slice(0, MAX_SUMMARY_LENGTH),
    patterns: cleanList(reply.patterns),
    tips: cleanList(reply.tips),
  };
}
