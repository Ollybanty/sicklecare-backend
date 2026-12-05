import { body, validationResult } from 'express-validator';
import { RULES } from '../utils/constants.js';
import { crisisRules, symptomLogRules } from './trackingValidators.js';

const count = (value) => (Array.isArray(value) ? value.length : 0);

// The request as a whole. Each entry is checked on its own by checkEntry.
export const syncBodyRules = [
  body('symptoms').optional().isArray().withMessage('symptoms must be a list'),
  body('crises').optional().isArray().withMessage('crises must be a list'),
  body()
    .custom((value) => count(value?.symptoms) + count(value?.crises) <= RULES.SYNC_MAX_ITEMS)
    .withMessage(`Send at most ${RULES.SYNC_MAX_ITEMS} entries at once`),
];

const clientIdRule = body('client_id')
  .exists({ values: 'null' })
  .withMessage('client_id is required')
  .bail()
  .isUUID()
  .withMessage('client_id must be a UUID');

// logged_at is required, or it would default to the time of syncing
export const syncSymptomRules = [
  clientIdRule,
  body('logged_at').exists({ values: 'null' }).withMessage('logged_at is required'),
  ...symptomLogRules(true),
];
export const syncCrisisRules = [clientIdRule, ...crisisRules(true)];

// Runs the rules on one entry as a pretend request body. Returns { data } (sanitised) or
// { field, message } for the first problem.
export async function checkEntry(entry, rules) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return { field: null, message: 'Each entry must be an object' };
  }
  const fakeReq = { body: { ...entry } };
  for (const rule of rules) await rule.run(fakeReq);

  const result = validationResult(fakeReq);
  if (result.isEmpty()) return { data: fakeReq.body };
  const [first] = result.array();
  return { field: first.path, message: first.msg };
}
