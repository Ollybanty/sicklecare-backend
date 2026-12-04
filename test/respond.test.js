import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sendError, sendSuccess } from '../src/utils/respond.js';

// A stand in for Express's res that remembers what was sent
function fakeRes() {
  return {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('sendSuccess with data and a message', () => {
  const res = sendSuccess(fakeRes(), { data: { id: 1 }, message: 'Saved', status: 201 });
  assert.equal(res.statusCode, 201);
  assert.deepEqual(res.body, { success: true, data: { id: 1 }, message: 'Saved' });
});

test('sendSuccess with only a message has data null', () => {
  const res = sendSuccess(fakeRes(), { message: 'Logged out' });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true, data: null, message: 'Logged out' });
});

test('sendError puts code, message and details under error', () => {
  const details = [{ field: 'email', message: 'Enter a valid email address' }];
  const res = sendError(fakeRes(), 400, 'VALIDATION_ERROR', 'Enter a valid email address', details);
  assert.deepEqual(res.body, {
    success: false,
    error: { code: 'VALIDATION_ERROR', message: 'Enter a valid email address', details },
  });
});
