import { body } from 'express-validator';
import { CRISIS_SEVERITY, RULES } from '../utils/constants.js';
import {
  booleanRule,
  numberRule,
  pastTimeRule,
  textListRule,
  textRule,
} from './commonValidators.js';

// true for create, false for update. Ranges match the table's CHECK rules.
const required = (isCreate) => (isCreate ? 'required' : 'optional');

export const symptomLogRules = (isCreate) => [
  // Defaults to now() when left out
  pastTimeRule('logged_at', 'optional'),
  numberRule('pain_level', { min: 0, max: 10, whole: true }, required(isCreate)),
  ...textListRule('pain_locations'),
  numberRule('temperature_c', { min: 30, max: 45 }),
  numberRule('fatigue_level', { min: 0, max: 10, whole: true }),
  numberRule('water_intake_ml', { min: 0, max: 10000, whole: true }),
  numberRule('sleep_hours', { min: 0, max: 24 }),
  booleanRule('high_stress'),
  booleanRule('had_trauma'),
  booleanRule('mosquito_bites'),
  textRule('notes', 1000),
];

export const crisisRules = (isCreate) => [
  pastTimeRule('started_at', required(isCreate)),
  // null means the crisis is still going on
  pastTimeRule('ended_at'),
  // When both are sent, compared as moments. Otherwise the table's CHECK catches it.
  body('ended_at')
    .custom(
      (value, { req }) =>
        !value || !req.body.started_at || Date.parse(value) >= Date.parse(req.body.started_at),
    )
    .withMessage('ended_at cannot be before started_at'),
  (isCreate
    ? body('severity').exists({ values: 'null' }).withMessage('severity is required').bail()
    : body('severity').optional()
  )
    .isIn(CRISIS_SEVERITY)
    .withMessage(`severity must be one of: ${CRISIS_SEVERITY.join(', ')}`),
  ...textListRule('triggers'),
  textRule('treatment', 500),
  booleanRule('hospital_care'),
  textRule('notes', 1000),
];

export const aiSummaryRules = [
  numberRule(
    'days',
    { min: RULES.AI_SUMMARY_MIN_DAYS, max: RULES.AI_SUMMARY_MAX_DAYS, whole: true },
    'optional',
  ),
];
