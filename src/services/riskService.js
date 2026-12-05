// to be handled by: Oladele Ogunyemi
import { RISK_LEVELS } from '../utils/constants.js';

// Crisis warning rules (proposal section 7). Pure functions, so every rule is unit tested.

// Explained in the README
export const POINTS = {
  severe_pain: 3, // pain 7 or more
  moderate_pain: 1, // pain 4 to 6
  fever: 3, // 38.0°C or more
  severe_fatigue: 1, // fatigue 7 or more
  low_water: 1, // under 1500 ml in a day
  high_stress: 1,
  trauma: 1,
  mosquito_bites: 1,
  extreme_weather: 1, // under 18°C or over 35°C
  recent_crisis: 2,
};

const LABELS = {
  severe_pain: 'Severe pain (7 or more out of 10)',
  moderate_pain: 'Moderate pain (4 to 6 out of 10)',
  fever: 'Fever (38°C or above)',
  severe_fatigue: 'Severe tiredness or weakness',
  low_water: 'Low water intake (under 1.5 litres)',
  high_stress: 'High stress',
  trauma: 'A recent injury or trauma',
  mosquito_bites: 'Mosquito bites',
  extreme_weather: 'Very cold or very hot weather',
  recent_crisis: 'A crisis in the last 3 weeks',
};

export const THRESHOLDS = { medium: 3, high: 6 };

const GENERAL_ADVICE = [
  'Drink plenty of water through the day',
  'Rest and avoid heavy activity',
  'Keep warm and avoid sudden cold',
];
const HIGH_ADVICE = [
  'Take your prescribed pain relief',
  'If the pain is severe or you have a fever, go to the hospital now',
];
const MEDIUM_ADVICE = ['Watch your symptoms closely and check your risk again later today'];

// Highest value of a field across the logs, or null if no log has it
function highest(logs, field) {
  const values = logs.map((log) => log[field]).filter((v) => v !== null && v !== undefined);
  return values.length ? Math.max(...values) : null;
}

// symptoms      symptom logs from the last RULES.RISK_WINDOW_HOURS (pain, fever, tiredness, water)
// activities    symptom logs from the last RULES.RISK_ACTIVITY_DAYS (stress, trauma, mosquitoes).
// recentCrisis  true if a crisis started in the last RULES.RECENT_CRISIS_DAYS
// weather       from getCurrentWeather(), or null when it's not available
export function scoreRisk({
  symptoms = [],
  activities = symptoms,
  recentCrisis = false,
  weather = null,
}) {
  // A Set so a factor seen in several logs counts once
  const found = new Set();

  const pain = highest(symptoms, 'pain_level');
  if (pain >= 7) found.add('severe_pain');
  else if (pain >= 4) found.add('moderate_pain');

  if (highest(symptoms, 'temperature_c') >= 38) found.add('fever');
  if (highest(symptoms, 'fatigue_level') >= 7) found.add('severe_fatigue');

  const lowWater = symptoms.some(
    (log) => log.water_intake_ml !== null && log.water_intake_ml < 1500,
  );
  if (lowWater) found.add('low_water');

  if (activities.some((log) => log.high_stress)) found.add('high_stress');
  if (activities.some((log) => log.had_trauma)) found.add('trauma');
  if (activities.some((log) => log.mosquito_bites)) found.add('mosquito_bites');

  const temp = weather?.temperature_c;
  if (typeof temp === 'number' && (temp < 18 || temp > 35)) found.add('extreme_weather');

  if (recentCrisis) found.add('recent_crisis');

  // Same order as POINTS every time
  const factors = Object.keys(POINTS)
    .filter((name) => found.has(name))
    .map((name) => ({ factor: name, label: LABELS[name], points: POINTS[name] }));
  const score = factors.reduce((total, f) => total + f.points, 0);

  let level = RISK_LEVELS.LOW;
  if (score >= THRESHOLDS.high) level = RISK_LEVELS.HIGH;
  else if (score >= THRESHOLDS.medium) level = RISK_LEVELS.MEDIUM;

  const advice = [
    ...GENERAL_ADVICE,
    ...(level === RISK_LEVELS.MEDIUM ? MEDIUM_ADVICE : []),
    ...(level === RISK_LEVELS.HIGH ? HIGH_ADVICE : []),
  ];

  return { score, level, factors, advice };
}
