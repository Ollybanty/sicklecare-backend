// to be handled by: Oladele Ogunyemi
// The crisis warning rules. Kept apart from the controller, with no database calls, so every
// rule can be tested on its own in test/riskService.test.js.
//
// Task: build scoreRisk({ symptoms, recentCrisis, weather }) and return
// { score, level, factors: [{ factor, points }], advice: [..] }.
//
//   symptoms      symptom_logs rows from the last RULES.RISK_WINDOW_HOURS (48), newest first
//   recentCrisis  true if a crisis started in the last 3 weeks
//   weather       from getCurrentWeather(), or null
//
// Suggested points (agree the numbers with your partner, then write them in the README so
// you can explain them to the tutor):
//   pain_level 7 or more            +3      pain_level 4 to 6          +1
//   temperature_c 38.0 or more      +3      fatigue_level 7 or more    +1
//   water_intake_ml under 1500      +1      high_stress                +1
//   had_trauma                      +1      mosquito_bites             +1
//   weather under 18°C or over 35°C +1      recentCrisis               +2
// Each factor counts once, even if it shows up in several logs.
// Level: 0 to 2 low, 3 to 5 medium, 6 or more high (use RISK_LEVELS).
//
// advice: always include the general steps (drink water, rest, keep warm). For high, add
// "Take your prescribed pain relief" and "If the pain is severe or you have a fever, go to
// the hospital now".
//
// Spec: proposal section 7
export function scoreRisk({ symptoms, recentCrisis, weather }) {
  throw new Error('scoreRisk is not built yet');
}
