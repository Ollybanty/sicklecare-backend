import { body, param, query } from 'express-validator';

// For routes with :id. Every id in this app is a UUID, so a bad one is a clear 400 instead
// of a Postgres error.
export const idParamRule = param('id').isUUID().withMessage('id must be a valid id');

// ?page= and ?limit= on list endpoints
export const paginationRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be 1 or more'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1 to 100'),
];

// required: must be sent. optional: may be left out, not null. nullable: null clears it.
function presence(chain, field, mode) {
  if (mode === 'required') {
    return chain.exists({ values: 'null' }).withMessage(`${field} is required`).bail();
  }
  if (mode === 'optional') return chain.optional();
  return chain.optional({ values: 'null' });
}

// Text up to max characters. Blank is refused, or saved as null when nullable.
export function textRule(field, max, mode = 'nullable') {
  const chain = presence(body(field), field, mode)
    .isString()
    .withMessage(`${field} must be text`)
    .bail()
    .trim()
    .isLength({ max })
    .withMessage(`${field} must be at most ${max} characters`);

  if (mode === 'nullable') {
    return chain.customSanitizer((value) => (value === '' ? null : value));
  }
  return chain.notEmpty().withMessage(`${field} cannot be empty`);
}

// Today in Lagos as YYYY-MM-DD (en-CA gives that format). UTC would lag an hour.
const lagosToday = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date());

// A date as YYYY-MM-DD that isn't in the future
export function pastDateRule(field, mode = 'nullable') {
  return (
    presence(body(field), field, mode)
      .isString()
      .withMessage(`${field} must be a date like 2024-05-14`)
      .bail()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage(`${field} must be a date like 2024-05-14`)
      .bail()
      // strict refuses dates like 2024-02-30
      .isISO8601({ strict: true })
      .withMessage(`${field} is not a real date`)
      .bail()
      .custom((value) => value <= lagosToday())
      .withMessage(`${field} cannot be in the future`)
  );
}
