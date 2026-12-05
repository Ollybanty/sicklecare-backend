import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.DATABASE_URL ??= 'postgresql://localhost:5432/unused';
process.env.JWT_SECRET ??= 'test';
const { errorHandler } = await import('../src/middleware/errorHandler.js');
const { AppError } = await import('../src/utils/AppError.js');

// A stand in for Express's res that remembers what was sent
function run(err) {
  const res = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  errorHandler(err, {}, res, () => {});
  return res;
}

test('an AppError keeps its status, code and message', () => {
  const res = run(new AppError(404, 'CRISIS_NOT_FOUND', 'Crisis not found'));
  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, {
    success: false,
    error: { code: 'CRISIS_NOT_FOUND', message: 'Crisis not found' },
  });
});

test('a duplicate email from Postgres becomes 409 and names the field', () => {
  const res = run({
    code: '23505',
    detail: 'Key (lower(email))=(ade@test.com) already exists.',
  });
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.error.code, 'DUPLICATE_VALUE');
  assert.equal(res.body.error.message, 'This email is already in use');
});

test('a failed CHECK becomes 400', () => {
  const res = run({ code: '23514', constraint: 'symptom_logs_pain_level_check' });
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('an unknown error is a 500 that hides the details', (t) => {
  t.mock.method(console, 'error', () => {});
  const res = run(new Error('secret database detail'));
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.error.code, 'INTERNAL_ERROR');
  assert.ok(!JSON.stringify(res.body).includes('secret'));
});
