import { body } from 'express-validator';
import { pastDateRule, textRule } from './commonValidators.js';

// One function per table for both create (true) and update (false)
const required = (isCreate) => (isCreate ? 'required' : 'optional');

export const admissionRules = (isCreate) => [
  textRule('hospital', 150, required(isCreate)),
  textRule('reason', 300, required(isCreate)),
  pastDateRule('admitted_on', required(isCreate)),
  // null means still in hospital
  pastDateRule('discharged_on'),
  // When both dates are sent. Otherwise the table's CHECK catches it.
  body('discharged_on')
    .custom((value, { req }) => !value || !req.body.admitted_on || value >= req.body.admitted_on)
    .withMessage('discharged_on cannot be before admitted_on'),
  textRule('notes', 1000),
];

export const surgeryRules = (isCreate) => [
  textRule('procedure_name', 150, required(isCreate)),
  textRule('hospital', 150),
  pastDateRule('surgery_date', required(isCreate)),
  textRule('notes', 1000),
];

export const transfusionRules = (isCreate) => [
  pastDateRule('transfused_on', required(isCreate)),
  textRule('hospital', 150),
  // Same range as the table. Defaults to 1 and can't be cleared.
  body('units')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('units must be a whole number from 1 to 20')
    .toInt(),
  textRule('reason', 300),
  textRule('reactions', 500),
];
