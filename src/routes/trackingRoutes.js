import { Router } from 'express';
import { requireAuth, requirePatient } from '../middleware/auth.js';
import { aiSummaryLimiter, crisisRiskLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { idParamRule } from '../validators/commonValidators.js';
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

router.get('/symptoms', requireAuth, requirePatient, listSymptomLogs);
router.post('/symptoms', requireAuth, requirePatient, createSymptomLog);
router.patch('/symptoms/:id', requireAuth, requirePatient, idParamRule, validate, updateSymptomLog);
router.delete(
  '/symptoms/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  deleteSymptomLog,
);

router.get('/crises', requireAuth, requirePatient, listCrises);
router.post('/crises', requireAuth, requirePatient, createCrisis);
router.patch('/crises/:id', requireAuth, requirePatient, idParamRule, validate, updateCrisis);
router.delete('/crises/:id', requireAuth, requirePatient, idParamRule, validate, deleteCrisis);

router.get('/crisis-risk', requireAuth, requirePatient, crisisRiskLimiter, getCrisisRisk);
router.get('/crisis-risk/history', requireAuth, requirePatient, listRiskChecks);

router.post(
  '/ai/symptom-summary',
  requireAuth,
  requirePatient,
  aiSummaryLimiter,
  getSymptomSummary,
);

router.post('/sync', requireAuth, requirePatient, syncEntries);

export default router;
