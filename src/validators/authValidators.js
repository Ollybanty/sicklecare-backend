import { body, query } from 'express-validator';
import { ACCOUNT_TYPES, RULES } from '../utils/constants.js';

// Trim and lowercase. Not normalizeEmail, which strips dots from Gmail addresses.
const emailRule = body('email')
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage('Enter a valid email address');

// 8 to 72 characters with a letter and a number. bcrypt ignores anything past 72.
const newPasswordRule = (field = 'password') =>
  body(field)
    .isString()
    .withMessage('Enter a password')
    .bail()
    .isLength({ min: RULES.PASSWORD_MIN_LENGTH, max: 72 })
    .withMessage(`Password must be ${RULES.PASSWORD_MIN_LENGTH} to 72 characters`)
    .bail()
    .matches(/[A-Za-z]/)
    .withMessage('Password must include a letter')
    .matches(/\d/)
    .withMessage('Password must include a number');

export const registerRules = [
  emailRule,
  newPasswordRule(),
  body('full_name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('full_name must be 2 to 100 characters'),
  body('account_type')
    .optional()
    .isIn(Object.values(ACCOUNT_TYPES))
    .withMessage(`account_type must be one of: ${Object.values(ACCOUNT_TYPES).join(', ')}`),
];

export const verifyEmailRules = [query('token').isHexadecimal().isLength({ min: 64, max: 64 })];

export const emailOnlyRules = [emailRule];

export const loginRules = [
  emailRule,
  body('password')
    .isString()
    .withMessage('Enter your password')
    .bail()
    .notEmpty()
    .withMessage('Enter your password'),
];

export const resetPasswordRules = [
  body('token')
    .isHexadecimal()
    .isLength({ min: 64, max: 64 })
    .withMessage('The reset token is not valid'),
  newPasswordRule(),
];

export const deleteMeRules = [
  body('password')
    .isString()
    .withMessage('Enter your password to confirm')
    .bail()
    .notEmpty()
    .withMessage('Enter your password to confirm'),
];
