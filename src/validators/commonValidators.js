import { param, query } from 'express-validator';

// For routes with :id. Every id in this app is a UUID, so a bad one is a clear 400 instead
// of a Postgres error.
export const idParamRule = param('id').isUUID().withMessage('id must be a valid id');

// ?page= and ?limit= on list endpoints
export const paginationRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be 1 or more'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1 to 100'),
];
