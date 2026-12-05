import { Router } from 'express';
import { requireAuth, requirePatient } from '../middleware/auth.js';
import { aiSummaryLimiter, crisisRiskLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { dateRangeRules, idParamRule, paginationRules } from '../validators/commonValidators.js';
import { aiSummaryRules, crisisRules, symptomLogRules } from '../validators/trackingValidators.js';
import { syncBodyRules } from '../validators/syncValidators.js';
import { listSymptomLogs } from '../controllers/symptoms/listSymptomLogs.js';
import { createSymptomLog } from '../controllers/symptoms/createSymptomLog.js';
import { updateSymptomLog } from '../controllers/symptoms/updateSymptomLog.js';
import { deleteSymptomLog } from '../controllers/symptoms/deleteSymptomLog.js';
import { listCrises } from '../controllers/crises/listCrises.js';
import { createCrisis } from '../controllers/crises/createCrisis.js';
import { updateCrisis } from '../controllers/crises/updateCrisis.js';
import { deleteCrisis } from '../controllers/crises/deleteCrisis.js';
import { getCrisisRisk } from '../controllers/crisisRisk/getCrisisRisk.js';
import { listRiskChecks } from '../controllers/crisisRisk/listRiskChecks.js';
import { getSymptomSummary } from '../controllers/ai/getSymptomSummary.js';
import { syncEntries } from '../controllers/sync/syncEntries.js';

// Symptom log, crises, the crisis warning, the AI summary and offline sync
// Add each endpoint's validator rules between the checks and the controller, then validate.
const router = Router();

// The same four routes for each table. true means the create rules.
const patient = [requireAuth, requirePatient];

router.get('/symptoms', ...patient, paginationRules, dateRangeRules, validate, listSymptomLogs);
router.post('/symptoms', ...patient, symptomLogRules(true), validate, createSymptomLog);
router.patch(
  '/symptoms/:id',
  ...patient,
  idParamRule,
  symptomLogRules(false),
  validate,
  updateSymptomLog,
);
router.delete('/symptoms/:id', ...patient, idParamRule, validate, deleteSymptomLog);

router.get('/crises', ...patient, paginationRules, validate, listCrises);
router.post('/crises', ...patient, crisisRules(true), validate, createCrisis);
router.patch('/crises/:id', ...patient, idParamRule, crisisRules(false), validate, updateCrisis);
router.delete('/crises/:id', ...patient, idParamRule, validate, deleteCrisis);

router.get('/crisis-risk', requireAuth, requirePatient, crisisRiskLimiter, getCrisisRisk);
router.get('/crisis-risk/history', ...patient, paginationRules, validate, listRiskChecks);

router.post(
  '/ai/symptom-summary',
  ...patient,
  // Before the limiter, so a bad request doesn't use up the allowance
  aiSummaryRules,
  validate,
  aiSummaryLimiter,
  getSymptomSummary,
);

router.post('/sync', ...patient, syncBodyRules, validate, syncEntries);

export default router;
