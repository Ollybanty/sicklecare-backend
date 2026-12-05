import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validationResult } from 'express-validator';
import {
  appointmentRules,
  markDoseRules,
  medicationRules,
} from '../src/validators/reminderValidators.js';
import {
  appointmentReminderMessage,
  doseReminderMessage,
  formatAppointmentTime,
  formatDoseTime,
} from '../src/services/reminderEmails.js';

async function check(rules, body) {
  const req = { body: { ...body } };
  for (const rule of rules) await rule.run(req);
  return {
    body: req.body,
    errors: validationResult(req)
      .array()
      .map((e) => e.path),
  };
}

const med = { name: 'Folic acid', dose: '5 mg', times: ['08:00'] };

test('times are sorted and repeats dropped', async () => {
  const out = await check(medicationRules(true), { ...med, times: ['20:00', '08:00', '08:00'] });
  assert.deepEqual(out.errors, []);
  assert.deepEqual(out.body.times, ['08:00', '20:00']);
});

test('times must be 1 to 6 times on the 24 hour clock', async () => {
  for (const times of [
    [],
    ['8:00'],
    ['24:00'],
    ['08:60'],
    ['8am'],
    [800],
    Array(7).fill('08:00'),
  ]) {
    const out = await check(medicationRules(true), { ...med, times });
    assert.deepEqual(out.errors, ['times'], JSON.stringify(times));
  }
});

test('name, dose and times are required on create but not on update', async () => {
  const create = await check(medicationRules(true), {});
  assert.deepEqual(create.errors, ['name', 'dose', 'times']);
  const update = await check(medicationRules(false), { notes: 'with food' });
  assert.deepEqual(update.errors, []);
});

test('start_date can be in the future, and end_date cannot be before it', async () => {
  const ok = await check(medicationRules(true), { ...med, start_date: '2099-01-01' });
  assert.deepEqual(ok.errors, []);
  const bad = await check(medicationRules(true), {
    ...med,
    start_date: '2026-12-10',
    end_date: '2026-12-01',
  });
  assert.deepEqual(bad.errors, ['end_date']);
});

test('start_date cannot be cleared, end_date can', async () => {
  const out = await check(medicationRules(false), { start_date: null, end_date: null });
  assert.deepEqual(out.errors, ['start_date']);
});

test('an appointment must be in the future and have a timezone', async () => {
  const future = new Date(Date.now() + 3600e3).toISOString();
  assert.deepEqual(
    (await check(appointmentRules(true), { title: 'Clinic', scheduled_at: future })).errors,
    [],
  );
  for (const scheduled_at of ['2020-01-01T10:00:00Z', '2099-01-01T10:00:00', '2099-01-01']) {
    const out = await check(appointmentRules(true), { title: 'Clinic', scheduled_at });
    assert.deepEqual(out.errors, ['scheduled_at'], scheduled_at);
  }
});

test('taken must be a real true or false', async () => {
  assert.deepEqual((await check(markDoseRules, { taken: true })).errors, []);
  for (const taken of [undefined, 'true', 1, null]) {
    assert.deepEqual((await check(markDoseRules, { taken })).errors, ['taken']);
  }
});

test('times in emails are Lagos time, whatever the server clock', () => {
  const at = new Date('2026-12-09T09:30:00Z');
  assert.equal(formatAppointmentTime(at), 'Wednesday 9 December 2026 at 10:30');
  assert.equal(formatDoseTime(new Date('2026-12-05T19:00:00Z')), '20:00');
});

test('appointment reminder has the title, place and time, with HTML escaped', () => {
  const msg = appointmentReminderMessage({
    to: 'amaka@example.com',
    fullName: 'Amaka',
    title: 'Haematology <review>',
    location: 'LUTH',
    scheduledAt: new Date('2026-12-09T09:30:00Z'),
  });
  assert.equal(msg.subject, 'Reminder: Haematology <review> on Wednesday 9 December 2026 at 10:30');
  assert.match(msg.text, /Haematology <review> at LUTH, on Wednesday 9 December 2026 at 10:30/);
  assert.match(msg.html, /Haematology &#60;review&#62;/);
  assert.doesNotMatch(msg.html, /<review>/);
});

test('one dose reminder lists every medication due at that time', () => {
  const at = new Date('2026-12-05T07:00:00Z');
  const one = doseReminderMessage({
    to: 'a@example.com',
    fullName: 'Amaka',
    scheduledFor: at,
    doses: [{ name: 'Folic acid', dose: '5 mg' }],
  });
  assert.equal(one.subject, 'Time for your Folic acid (08:00)');
  const two = doseReminderMessage({
    to: 'a@example.com',
    fullName: 'Amaka',
    scheduledFor: at,
    doses: [
      { name: 'Folic acid', dose: '5 mg' },
      { name: 'Hydroxyurea', dose: '500 mg' },
    ],
  });
  assert.equal(two.subject, 'Time for your 08:00 medications');
  assert.match(two.text, /- Folic acid, 5 mg\n- Hydroxyurea, 500 mg/);
});
