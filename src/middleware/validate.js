import { validationResult } from 'express-validator';
import { sendError } from '../utils/respond.js';

// Use after express-validator rules: returns 400 VALIDATION_ERROR listing every failed rule
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return sendError(res, 400, 'VALIDATION_ERROR', details[0].message, details);
}
