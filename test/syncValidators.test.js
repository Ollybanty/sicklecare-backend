import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkEntry, syncCrisisRules, syncSymptomRules } from '../src/validators/syncValidators.js';

const id = '3f6c1a52-8d1e-4b7a-9c2f-1e5d7a9b0c11';
const past = '2026-12-01T08:00:00+01:00';

test('a good symptom entry passes and is sanitised like POST /symptoms', async () => {
  const out = await checkEntry(
    { client_id: id, logged_at: past, pain_level: '6', notes: '  sore  ' },
    syncSymptomRules,
  );
  assert.equal(out.data.pain_level, 6);
  assert.equal(out.data.notes, 'sore');
});

test('client_id is required and must be a UUID', async () => {
  let out = await checkEntry({ logged_at: past, pain_level: 3 }, syncSymptomRules);
  assert.deepEqual(out, { field: 'client_id', message: 'client_id is required' });
  out = await checkEntry({ client_id: 'abc', logged_at: past, pain_level: 3 }, syncSymptomRules);
  assert.equal(out.message, 'client_id must be a UUID');
});

test('logged_at is required for a synced symptom entry', async () => {
  const out = await checkEntry({ client_id: id, pain_level: 3 }, syncSymptomRules);
  assert.equal(out.field, 'logged_at');
});

test('the usual symptom ranges still apply', async () => {
  const out = await checkEntry(
    { client_id: id, logged_at: past, pain_level: 11 },
    syncSymptomRules,
  );
  assert.equal(out.field, 'pain_level');
});

test('crisis entries use the crisis rules, including the end before start check', async () => {
  const good = await checkEntry(
    { client_id: id, started_at: past, severity: 'mild' },
    syncCrisisRules,
  );
  assert.ok(good.data);
  const bad = await checkEntry(
    { client_id: id, started_at: past, ended_at: '2026-11-30T08:00:00+01:00', severity: 'mild' },
    syncCrisisRules,
  );
  assert.equal(bad.field, 'ended_at');
});

test('an entry that is not an object is refused', async () => {
  for (const entry of [null, 'text', 5, [1]]) {
    const out = await checkEntry(entry, syncSymptomRules);
    assert.equal(out.message, 'Each entry must be an object');
  }
});

test('checking one entry leaves the original untouched', async () => {
  const entry = { client_id: id, logged_at: past, pain_level: '4' };
  await checkEntry(entry, syncSymptomRules);
  assert.equal(entry.pain_level, '4');
});
