import { body, query } from 'express-validator';
import { booleanRule, textRule } from './commonValidators.js';

const required = (isCreate) => (isCreate ? 'required' : 'optional');

// Like presence() in commonValidators
function start(field, mode) {
  if (mode === 'required') {
    return body(field).exists({ values: 'null' }).withMessage(`${field} is required`).bail();
  }
  if (mode === 'optional') return body(field).optional();
  return body(field).optional({ values: 'null' });
}

const TIME_OF_DAY = /^([01]\d|2[0-3]):[0-5]\d$/;

// 1 to 6 times of day, sorted, with repeats dropped
const timesRule = (mode) =>
  start('times', mode)
    .isArray({ min: 1, max: 6 })
    .withMessage('times must be a list of 1 to 6 times, like ["08:00", "20:00"]')
    .bail()
    .custom((list) => list.every((time) => typeof time === 'string' && TIME_OF_DAY.test(time)))
    .withMessage('Each time must be on the 24 hour clock, like 08:00 or 20:30')
    .bail()
    .customSanitizer((list) => [...new Set(list)].sort());

// Unlike pastDateRule, the future is fine: a course can start next week
const dateRule = (field, mode) =>
  start(field, mode)
    .isString()
    .withMessage(`${field} must be a date like 2026-12-05`)
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage(`${field} must be a date like 2026-12-05`)
    .bail()
    .isISO8601({ strict: true })
    .withMessage(`${field} is not a real date`);

const futureTimeRule = (field, mode) =>
  start(field, mode)
    .isString()
    .withMessage(`${field} must be a time like 2026-12-09T10:30:00+01:00`)
    .bail()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage(`${field} must be a time like 2026-12-09T10:30:00+01:00`)
    .bail()
    .matches(/T.*(Z|[+-]\d{2}:?\d{2})$/)
    .withMessage(`${field} must include a timezone, like +01:00 or Z`)
    .bail()
    .custom((value) => Date.parse(value) > Date.now())
    .withMessage(`${field} must be in the future`);

export const medicationRules = (isCreate) => [
  textRule('name', 100, required(isCreate)),
  textRule('dose', 100, required(isCreate)),
  timesRule(required(isCreate)),
  // Can't be cleared, the column is NOT NULL
  dateRule('start_date', 'optional'),
  dateRule('end_date', 'nullable'),
  // When both are sent. Otherwise the table's CHECK catches it.
  body('end_date')
    .custom((value, { req }) => !value || !req.body.start_date || value >= req.body.start_date)
    .withMessage('end_date cannot be before start_date'),
  booleanRule('is_active'),
  textRule('notes', 1000),
];

export const appointmentRules = (isCreate) => [
  textRule('title', 150, required(isCreate)),
  textRule('location', 200),
  futureTimeRule('scheduled_at', required(isCreate)),
  textRule('notes', 1000),
];

// Query values are always text
const trueOrFalse = (field) =>
  query(field).optional().isIn(['true', 'false']).withMessage(`${field} must be true or false`);

export const listMedicationsRules = [trueOrFalse('active')];
export const listAppointmentsRules = [trueOrFalse('upcoming')];

export const listDosesRules = [
  query('date')
    .optional()
    // ?date=a&date=b would arrive as a list
    .custom((value) => typeof value === 'string')
    .withMessage('date must be a single date')
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('date must be a date like 2026-12-05')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('date is not a real date'),
];

export const markDoseRules = [booleanRule('taken', 'required')];
