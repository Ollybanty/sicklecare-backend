import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildInsert, buildSet } from '../src/utils/sql.js';

test('buildSet uses only allowed fields that were sent', () => {
  const out = buildSet(['city', 'phone', 'state'], {
    city: 'Ibadan',
    phone: null,
    password_hash: 'x',
    user_id: 'someone-else',
  });
  assert.equal(out.setClause, 'city = $1, phone = $2');
  assert.deepEqual(out.values, ['Ibadan', null]);
});

test('buildSet can start the params after other ones', () => {
  const out = buildSet(['city'], { city: 'Lagos' }, 3);
  assert.equal(out.setClause, 'city = $3');
});

test('buildSet with nothing sent gives an empty clause', () => {
  assert.equal(buildSet(['city'], {}).setClause, '');
});

test('buildInsert leaves out fields that were not sent, so table defaults apply', () => {
  const out = buildInsert(['logged_at', 'pain_level', 'notes'], { pain_level: 6, user_id: 'x' }, 2);
  assert.equal(out.columns, 'pain_level');
  assert.equal(out.placeholders, '$2');
  assert.deepEqual(out.values, [6]);
});

test('buildInsert keeps null and numbers the params in order', () => {
  const out = buildInsert(['a', 'b', 'c'], { a: 1, b: null, c: 'x' }, 2);
  assert.equal(out.columns, 'a, b, c');
  assert.equal(out.placeholders, '$2, $3, $4');
  assert.deepEqual(out.values, [1, null, 'x']);
});
