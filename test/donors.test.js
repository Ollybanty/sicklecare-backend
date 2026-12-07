import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validationResult } from 'express-validator';
import { BLOOD_GROUPS } from '../src/utils/constants.js';
import { isCompatible } from '../src/services/donorRules.js';
import { requestAcceptedMessage, youAcceptedMessage } from '../src/services/donorEmails.js';
import {
  listDonorRequestsRules,
  requestDonorRules,
  respondDonorRequestRules,
  saveDonorProfileRules,
  searchDonorsRules,
} from '../src/validators/donorValidators.js';

// Runs a list of rules on a fake request and returns the fields that failed
async function failedFields(rules, { body = {}, query = {} } = {}) {
  const req = { body, query, params: {} };
  for (const rule of rules) await rule.run(req);
  return validationResult(req)
    .array()
    .map((e) => e.path);
}

const lagosDay = (offsetDays) =>
  new Date(Date.now() + offsetDays * 86400000).toLocaleDateString('en-CA', {
    timeZone: 'Africa/Lagos',
  });

test('O- can give to everyone, and everyone can take their own group', () => {
  for (const group of BLOOD_GROUPS) {
    assert.ok(isCompatible(group, 'O-'), `O- to ${group}`);
    assert.ok(isCompatible(group, group), `${group} to ${group}`);
  }
});

test('incompatible pairs are refused', () => {
  assert.equal(isCompatible('O+', 'A+'), false);
  assert.equal(isCompatible('A-', 'A+'), false);
  assert.equal(isCompatible('B+', 'AB+'), false);
  assert.equal(isCompatible('O-', 'O+'), false);
  assert.equal(isCompatible('AB+', 'AB+'), true);
});

test('a donor profile needs a real blood group and a city', async () => {
  assert.deepEqual(await failedFields(saveDonorProfileRules, { body: { city: 'Lagos' } }), [
    'blood_group',
  ]);
  assert.deepEqual(
    await failedFields(saveDonorProfileRules, { body: { blood_group: 'Z+', city: 'Lagos' } }),
    ['blood_group'],
  );
  assert.deepEqual(await failedFields(saveDonorProfileRules, { body: { blood_group: 'O+' } }), [
    'city',
  ]);
  assert.deepEqual(
    await failedFields(saveDonorProfileRules, {
      body: { blood_group: 'O+', city: 'Lagos', last_donated_on: lagosDay(30) },
    }),
    ['last_donated_on'],
  );
});

test('search explains how to send + in a URL', async () => {
  const req = { body: {}, query: { blood_group: 'A ' }, params: {} };
  for (const rule of searchDonorsRules) await rule.run(req);
  assert.match(validationResult(req).array()[0].msg, /%2B/);
});

test('needed_by can be today but not yesterday', async () => {
  const body = { hospital: 'LUTH', city: 'Lagos' };
  assert.deepEqual(
    await failedFields(requestDonorRules, { body: { ...body, needed_by: lagosDay(0) } }),
    [],
  );
  assert.deepEqual(
    await failedFields(requestDonorRules, { body: { ...body, needed_by: lagosDay(-1) } }),
    ['needed_by'],
  );
});

test('role, status and action only take the listed values', async () => {
  assert.deepEqual(await failedFields(listDonorRequestsRules, { query: { role: 'sent' } }), []);
  assert.deepEqual(await failedFields(listDonorRequestsRules, { query: { role: 'mine' } }), [
    'role',
  ]);
  assert.deepEqual(await failedFields(listDonorRequestsRules, { query: { status: 'done' } }), [
    'status',
  ]);
  assert.deepEqual(await failedFields(respondDonorRequestRules), ['action']);
  assert.deepEqual(await failedFields(respondDonorRequestRules, { body: { action: 'maybe' } }), [
    'action',
  ]);
  assert.deepEqual(
    await failedFields(respondDonorRequestRules, { body: { action: 'decline' } }),
    [],
  );
});

test('the accepted emails always carry an email address, even without a phone', () => {
  const donor = { name: 'Tolu', phone: null, email: 'tolu@example.com' };
  const toPatient = requestAcceptedMessage({ to: 'p@example.com', patientName: 'Ada', donor });
  assert.match(toPatient.text, /Phone: Not saved/);
  assert.match(toPatient.text, /Email: tolu@example.com/);

  const patient = { name: 'Ada', phone: '+234 801 111 1111', email: 'ada@example.com' };
  const toDonor = youAcceptedMessage({
    to: 'd@example.com',
    donorName: 'Tolu',
    patient,
    hospital: 'LUTH',
  });
  assert.match(toDonor.text, /Phone: \+234 801 111 1111/);
  assert.match(toDonor.text, /Hospital: LUTH/);
});

test('names are escaped in the HTML', () => {
  const donor = { name: '<b>Tolu</b>', phone: null, email: 'tolu@example.com' };
  const message = requestAcceptedMessage({ to: 'p@example.com', patientName: 'Ada', donor });
  assert.ok(!message.html.includes('<b>Tolu</b>'));
});
