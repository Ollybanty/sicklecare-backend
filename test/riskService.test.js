import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreRisk, POINTS } from '../src/services/riskService.js';

// A log with nothing worrying in it
const log = (fields = {}) => ({
  pain_level: 1,
  temperature_c: 36.8,
  fatigue_level: 2,
  water_intake_ml: 2500,
  high_stress: false,
  had_trauma: false,
  mosquito_bites: false,
  ...fields,
});
const mild = { temperature_c: 27 };
const names = (result) => result.factors.map((f) => f.factor);

test('no symptoms and mild weather is low, with the general advice only', () => {
  const r = scoreRisk({ symptoms: [], weather: mild });
  assert.equal(r.score, 0);
  assert.equal(r.level, 'low');
  assert.deepEqual(r.factors, []);
  assert.equal(r.advice.length, 3);
});

test('calm logs score nothing', () => {
  assert.equal(scoreRisk({ symptoms: [log(), log()] }).score, 0);
});

test('pain 8 and a fever of 38.5 is high (3 + 3)', () => {
  const r = scoreRisk({ symptoms: [log({ pain_level: 8, temperature_c: 38.5 })] });
  assert.equal(r.score, 6);
  assert.equal(r.level, 'high');
  assert.deepEqual(names(r), ['severe_pain', 'fever']);
  assert.ok(r.advice.some((a) => /hospital/.test(a)));
});

test('pain 8, fever, low water and a recent crisis is high', () => {
  const r = scoreRisk({
    symptoms: [log({ pain_level: 8, temperature_c: 38.5, water_intake_ml: 900 })],
    recentCrisis: true,
  });
  assert.equal(r.score, 3 + 3 + 1 + 2);
  assert.equal(r.level, 'high');
});

test('pain boundaries: 3 nothing, 4 and 6 moderate, 7 severe', () => {
  assert.deepEqual(names(scoreRisk({ symptoms: [log({ pain_level: 3 })] })), []);
  assert.deepEqual(names(scoreRisk({ symptoms: [log({ pain_level: 4 })] })), ['moderate_pain']);
  assert.deepEqual(names(scoreRisk({ symptoms: [log({ pain_level: 6 })] })), ['moderate_pain']);
  assert.deepEqual(names(scoreRisk({ symptoms: [log({ pain_level: 7 })] })), ['severe_pain']);
});

test('severe and moderate pain in different logs only counts severe', () => {
  const r = scoreRisk({ symptoms: [log({ pain_level: 5 }), log({ pain_level: 9 })] });
  assert.deepEqual(names(r), ['severe_pain']);
  assert.equal(r.score, POINTS.severe_pain);
});

test('fever starts at exactly 38.0', () => {
  assert.deepEqual(names(scoreRisk({ symptoms: [log({ temperature_c: 37.9 })] })), []);
  assert.deepEqual(names(scoreRisk({ symptoms: [log({ temperature_c: 38 })] })), ['fever']);
});

test('the same factor in two logs only counts once', () => {
  const r = scoreRisk({ symptoms: [log({ temperature_c: 38.2 }), log({ temperature_c: 39.1 })] });
  assert.equal(r.score, POINTS.fever);
});

test('missing values (null) never add points', () => {
  const r = scoreRisk({
    symptoms: [log({ temperature_c: null, fatigue_level: null, water_intake_ml: null })],
  });
  assert.equal(r.score, 0);
});

test('water: 1499 is low, 1500 is fine', () => {
  assert.deepEqual(names(scoreRisk({ symptoms: [log({ water_intake_ml: 1499 })] })), ['low_water']);
  assert.deepEqual(names(scoreRisk({ symptoms: [log({ water_intake_ml: 1500 })] })), []);
});

test('stress, trauma and mosquito bites come from the longer activities window', () => {
  const r = scoreRisk({
    symptoms: [log()],
    activities: [log(), log({ high_stress: true, had_trauma: true, mosquito_bites: true })],
  });
  assert.deepEqual(names(r), ['high_stress', 'trauma', 'mosquito_bites']);
  assert.equal(r.score, 3);
  assert.equal(r.level, 'medium');
  assert.ok(r.advice.some((a) => /check your risk again/.test(a)));
});

test('weather: 17.9 and 35.1 count, 18 and 35 do not', () => {
  for (const [temperature_c, counts] of [
    [17.9, true],
    [18, false],
    [35, false],
    [35.1, true],
  ]) {
    const r = scoreRisk({ symptoms: [], weather: { temperature_c } });
    assert.equal(names(r).includes('extreme_weather'), counts, `temperature ${temperature_c}`);
  }
});

test('no weather (null) still works and adds nothing', () => {
  const r = scoreRisk({ symptoms: [log({ pain_level: 8 })], weather: null });
  assert.equal(r.score, 3);
  assert.equal(r.level, 'medium');
});

test('level boundaries: 2 low, 3 medium, 5 medium, 6 high', () => {
  const at = (symptoms, extra = {}) => scoreRisk({ symptoms, ...extra }).level;
  assert.equal(at([], { recentCrisis: true }), 'low'); // 2
  assert.equal(at([log({ pain_level: 8 })]), 'medium'); // 3
  assert.equal(at([log({ pain_level: 8 })], { recentCrisis: true }), 'medium'); // 5
  assert.equal(at([log({ pain_level: 8, fatigue_level: 8 })], { recentCrisis: true }), 'high'); // 6
});

test('every factor has a label and its points', () => {
  const r = scoreRisk({
    symptoms: [log({ pain_level: 9, temperature_c: 39, fatigue_level: 9, water_intake_ml: 100 })],
    activities: [log({ high_stress: true, had_trauma: true, mosquito_bites: true })],
    recentCrisis: true,
    weather: { temperature_c: 12 },
  });
  const total = Object.values(POINTS).reduce((a, b) => a + b, 0) - POINTS.moderate_pain;
  assert.equal(r.score, total);
  assert.ok(r.factors.every((f) => f.label && f.points === POINTS[f.factor]));
});
