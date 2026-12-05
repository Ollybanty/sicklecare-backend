import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSummaryMessages,
  cleanSummary,
  lagosDateTime,
  toAiCrisis,
  toAiLog,
} from '../src/services/aiSummaryService.js';

const fullLog = {
  logged_at: new Date('2026-12-04T07:30:00Z'),
  pain_level: 6,
  pain_locations: ['back'],
  temperature_c: 37.2,
  fatigue_level: 5,
  water_intake_ml: 1800,
  sleep_hours: 7.5,
  high_stress: true,
  had_trauma: false,
  mosquito_bites: false,
  notes: 'Called Mama on 08012345678',
  full_name: 'Ade Bello',
};

test('lagosDateTime shows Lagos time, one hour ahead of UTC', () => {
  assert.equal(lagosDateTime(new Date('2026-12-04T23:30:00Z')), '2026-12-05 00:30');
});

test('toAiLog keeps only the symptom fields, never notes or a name', () => {
  assert.deepEqual(toAiLog(fullLog), {
    time: '2026-12-04 08:30',
    pain: 6,
    pain_locations: ['back'],
    temperature_c: 37.2,
    fatigue: 5,
    water_ml: 1800,
    sleep_hours: 7.5,
    high_stress: true,
  });
});

test('toAiLog drops null, false and empty lists', () => {
  const log = {
    logged_at: fullLog.logged_at,
    pain_level: 0,
    temperature_c: null,
    pain_locations: [],
  };
  assert.deepEqual(toAiLog(log), { time: '2026-12-04 08:30', pain: 0 });
});

test('toAiCrisis marks an open crisis and leaves out treatment and notes', () => {
  const crisis = {
    started_at: new Date('2026-12-01T10:00:00Z'),
    ended_at: null,
    severity: 'severe',
    triggers: ['cold'],
    hospital_care: true,
    treatment: 'Dr Okafor gave me something',
    notes: 'private',
  };
  assert.deepEqual(toAiCrisis(crisis), {
    started: '2026-12-01 11:00',
    ended: 'still going',
    severity: 'severe',
    triggers: ['cold'],
    hospital_care: true,
  });
});

test('buildSummaryMessages puts the rules in the system message and only data in the user one', () => {
  const [system, user] = buildSummaryMessages({ days: 14, logs: [fullLog], crises: [] });
  assert.equal(system.role, 'system');
  assert.match(system.content, /Do not diagnose/);
  assert.match(system.content, /medication/);
  assert.equal(user.role, 'user');
  const data = JSON.parse(user.content);
  assert.equal(data.period_days, 14);
  assert.equal(data.symptom_logs.length, 1);
  assert.doesNotMatch(user.content, /Ade|Bello|0801|Mama/);
});

test('cleanSummary keeps the three fields, trimmed, and nothing else', () => {
  const out = cleanSummary({
    summary: '  Your pain was mostly mild.  ',
    patterns: [' Pain was worse at night ', '', 42, null],
    tips: 'drink water',
    extra: 'ignored',
  });
  assert.deepEqual(out, {
    summary: 'Your pain was mostly mild.',
    patterns: ['Pain was worse at night'],
    tips: [],
  });
});

test('cleanSummary caps lists at 5 items and long text', () => {
  const out = cleanSummary({ summary: 'x'.repeat(5000), tips: Array(9).fill('y'.repeat(400)) });
  assert.equal(out.summary.length, 2000);
  assert.equal(out.tips.length, 5);
  assert.equal(out.tips[0].length, 300);
});

test('cleanSummary with no usable summary throws AI_UNAVAILABLE', () => {
  for (const reply of [{}, null, { summary: '   ' }, { summary: 12 }]) {
    assert.throws(() => cleanSummary(reply), { status: 503, code: 'AI_UNAVAILABLE' });
  }
});
