import { body } from 'express-validator';
import { BLOOD_GROUPS, GENOTYPES } from '../utils/constants.js';

// Optional text. null clears it, and a blank string is saved as null.
const optionalText = (field, max) =>
  body(field)
    .optional({ values: 'null' })
    .isString()
    .withMessage(`${field} must be text`)
    .bail()
    .trim()
    .isLength({ max })
    .withMessage(`${field} must be at most ${max} characters`)
    .customSanitizer((value) => (value === '' ? null : value));

// YYYY-MM-DD. isISO8601 strict below refuses dates that don't exist, like 2024-02-30.
const isDateOnly = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export const updateProfileRules = [
  // full_name can change but can't be cleared: the column is NOT NULL
  body('full_name')
    .optional()
    .isString()
    .withMessage('full_name must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('full_name must be 2 to 100 characters'),
  body('date_of_birth')
    .optional({ values: 'null' })
    .isString()
    .bail()
    .custom(isDateOnly)
    .withMessage('date_of_birth must be a date like 2001-05-14')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('date_of_birth is not a real date')
    .bail()
    .custom((value) => value <= new Date().toISOString().slice(0, 10))
    .withMessage('date_of_birth cannot be in the future'),
  body('gender')
    .optional({ values: 'null' })
    .isIn(['male', 'female'])
    .withMessage('gender must be male or female'),
  body('phone')
    .optional({ values: 'null' })
    .isString()
    .bail()
    .trim()
    .matches(/^\+?[0-9 ]{7,20}$/)
    .withMessage('phone must be 7 to 20 digits, with an optional + at the start'),
  optionalText('address', 200),
  optionalText('city', 100),
  optionalText('state', 100),
  optionalText('emergency_contact_name', 100),
  optionalText('emergency_contact_relation', 50),
  // The crisis alert is emailed here, so it must be a real address
  body('emergency_contact_email')
    .optional({ values: 'null' })
    .isString()
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('emergency_contact_email must be a valid email'),
  body('emergency_contact_phone')
    .optional({ values: 'null' })
    .isString()
    .bail()
    .trim()
    .matches(/^\+?[0-9 ]{7,20}$/)
    .withMessage('emergency_contact_phone must be 7 to 20 digits, with an optional + at the start'),
];

// A list of short strings, like allergies
const textList = (field) => [
  body(field)
    .optional({ values: 'null' })
    .isArray({ max: 20 })
    .withMessage(`${field} must be a list of at most 20 items`),
  body(`${field}.*`)
    .isString()
    .withMessage(`Each item in ${field} must be text`)
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage(`Each item in ${field} must be 1 to 100 characters`),
];

export const updateHealthInfoRules = [
  body('genotype')
    .optional({ values: 'null' })
    .isIn(GENOTYPES)
    .withMessage(`genotype must be one of: ${GENOTYPES.join(', ')}`),
  body('blood_group')
    .optional({ values: 'null' })
    .isIn(BLOOD_GROUPS)
    .withMessage(`blood_group must be one of: ${BLOOD_GROUPS.join(', ')}`),
  ...textList('other_conditions'),
  ...textList('allergies'),
  // Matches the database rule: more than 0 and less than 25 g/dL
  body('baseline_hb')
    .optional({ values: 'null' })
    .isFloat({ gt: 0, lt: 25 })
    .withMessage('baseline_hb must be a number between 0 and 25')
    .toFloat(),
  // A real boolean, not the text "true"
  body('on_hydroxyurea')
    .optional()
    .custom((value) => typeof value === 'boolean')
    .withMessage('on_hydroxyurea must be true or false'),
  optionalText('notes', 1000),
];
