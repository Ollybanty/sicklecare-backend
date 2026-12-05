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

// Allows for a phone clock that runs a little fast
const CLOCK_SLACK_MS = 5 * 60 * 1000;

// A time with a timezone, like 2026-12-04T08:30:00+01:00 or ...Z, not in the future
export function pastTimeRule(field, mode = 'nullable') {
  return presence(body(field), field, mode)
    .isString()
    .withMessage(`${field} must be a time like 2026-12-04T08:30:00+01:00`)
    .bail()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage(`${field} must be a time like 2026-12-04T08:30:00+01:00`)
    .bail()
    .matches(/T.*(Z|[+-]\d{2}:?\d{2})$/)
    .withMessage(`${field} must include a timezone, like +01:00 or Z`)
    .bail()
    .custom((value) => Date.parse(value) <= Date.now() + CLOCK_SLACK_MS)
    .withMessage(`${field} cannot be in the future`);
}

// A number from min to max. whole: true for integer columns. "6" becomes 6.
export function numberRule(field, { min, max, whole = false }, mode = 'nullable') {
  const chain = presence(body(field), field, mode);
  return whole
    ? chain
        .isInt({ min, max })
        .withMessage(`${field} must be a whole number from ${min} to ${max}`)
        .toInt()
    : chain
        .isFloat({ min, max })
        .withMessage(`${field} must be a number from ${min} to ${max}`)
        .toFloat();
}

// A real true or false, not the text "true"
export function booleanRule(field, mode = 'optional') {
  return presence(body(field), field, mode)
    .custom((value) => typeof value === 'boolean')
    .withMessage(`${field} must be true or false`);
}

// A list of short strings, trimmed, with repeats dropped
export function textListRule(field, mode = 'optional', { maxItems = 20, maxLength = 100 } = {}) {
  return [
    presence(body(field), field, mode)
      .isArray({ max: maxItems })
      .withMessage(`${field} must be a list of at most ${maxItems} items`)
      .bail()
      .customSanitizer((list) => [
        ...new Set(list.map((item) => (typeof item === 'string' ? item.trim() : item))),
      ]),
    body(`${field}.*`)
      .isString()
      .withMessage(`Each item in ${field} must be text`)
      .bail()
      .isLength({ min: 1, max: maxLength })
      .withMessage(`Each item in ${field} must be 1 to ${maxLength} characters`),
  ];
}

// Optional ?from= and ?to= dates. from can't be after to.
export const dateRangeRules = [
  query('from')
    .optional()
    .custom((value) => typeof value === 'string')
    .withMessage('from must be a single date')
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('from must be a date like 2026-12-01')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('from is not a real date'),
  query('to')
    .optional()
    .custom((value) => typeof value === 'string')
    .withMessage('to must be a single date')
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('to must be a date like 2026-12-31')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('to is not a real date')
    .bail()
    .custom((value, { req }) => !req.query.from || req.query.from <= value)
    .withMessage('from cannot be after to'),
];
