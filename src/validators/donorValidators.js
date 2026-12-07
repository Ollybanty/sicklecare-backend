// to be handled by: Orji Onyinyechi Lilian
// Validates donor network input before it reaches the controllers.
import { body, query as queryParam } from 'express-validator';
import { BLOOD_GROUPS, DONOR_REQUEST_STATUS } from '../utils/constants.js';
import { booleanRule, paginationRules, pastDateRule, textRule } from './commonValidators.js';

export const saveDonorProfileRules = [
  body('blood_group')
    .exists({ values: 'null' })
    .withMessage('blood_group is required')
    .bail()
    .isIn(BLOOD_GROUPS)
    .withMessage(`blood_group must be one of: ${BLOOD_GROUPS.join(', ')}`),

  textRule('city', 100, 'required'),
  textRule('state', 100),
  booleanRule('is_available'),
  pastDateRule('last_donated_on'),
];

export const searchDonorsRules = [
  queryParam('blood_group')
    .optional({ checkFalsy: true })
    .isIn(BLOOD_GROUPS)
    .withMessage(
      `blood_group must be one of: ${BLOOD_GROUPS.join(', ')}. In a URL, send + as %2B, like A%2B`,
    ),

  queryParam('city')
    .optional({ checkFalsy: true })
    .isString()
    .withMessage('city must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('city cannot be empty')
    .bail()
    .isLength({ max: 100 })
    .withMessage('city must not exceed 100 characters'),

  ...paginationRules,
];

export const requestDonorRules = [
  textRule('hospital', 200, 'required'),
  textRule('city', 100, 'required'),

  body('needed_by')
    .exists({ values: 'null' })
    .withMessage('needed_by is required')
    .bail()
    .isString()
    .withMessage('needed_by must be a date like 2026-12-06')
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('needed_by must be a date like 2026-12-06')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('needed_by must be a valid date')
    .bail()
    .custom((value) => {
      const today = new Date().toLocaleDateString('en-CA', {
        timeZone: 'Africa/Lagos',
      });
      return value >= today;
    })
    .withMessage('needed_by cannot be in the past'),

  textRule('message', 1000),
];

const STATUSES = Object.values(DONOR_REQUEST_STATUS);

export const listDonorRequestsRules = [
  queryParam('role')
    .optional()
    .isIn(['sent', 'received'])
    .withMessage('role must be sent or received'),
  queryParam('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  ...paginationRules,
];

export const respondDonorRequestRules = [
  body('action')
    .exists({ values: 'null' })
    .withMessage('action is required')
    .bail()
    .isIn(['accept', 'decline', 'cancel'])
    .withMessage('action must be accept, decline or cancel'),
];
