import { Router } from 'express';
import { requireAuth, requirePatient } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamRule } from '../validators/commonValidators.js';
import { updateHealthInfoRules } from '../validators/profileValidators.js';
import { getHealthInfo } from '../controllers/healthInfo/getHealthInfo.js';
import { updateHealthInfo } from '../controllers/healthInfo/updateHealthInfo.js';
import { listAdmissions } from '../controllers/admissions/listAdmissions.js';
import { createAdmission } from '../controllers/admissions/createAdmission.js';
import { updateAdmission } from '../controllers/admissions/updateAdmission.js';
import { deleteAdmission } from '../controllers/admissions/deleteAdmission.js';
import { listSurgeries } from '../controllers/surgeries/listSurgeries.js';
import { createSurgery } from '../controllers/surgeries/createSurgery.js';
import { updateSurgery } from '../controllers/surgeries/updateSurgery.js';
import { deleteSurgery } from '../controllers/surgeries/deleteSurgery.js';
import { listTransfusions } from '../controllers/transfusions/listTransfusions.js';
import { createTransfusion } from '../controllers/transfusions/createTransfusion.js';
import { updateTransfusion } from '../controllers/transfusions/updateTransfusion.js';
import { deleteTransfusion } from '../controllers/transfusions/deleteTransfusion.js';
import { getHealthSummary } from '../controllers/reports/getHealthSummary.js';

// Health information, medical history and the health report
// Add each endpoint's validator rules between the checks and the controller, then validate.
const router = Router();

router.get('/health-info', requireAuth, requirePatient, getHealthInfo);
router.put(
  '/health-info',
  requireAuth,
  requirePatient,
  updateHealthInfoRules,
  validate,
  updateHealthInfo,
);

router.get('/admissions', requireAuth, requirePatient, listAdmissions);
router.post('/admissions', requireAuth, requirePatient, createAdmission);
router.patch(
  '/admissions/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  updateAdmission,
);
router.delete(
  '/admissions/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  deleteAdmission,
);

router.get('/surgeries', requireAuth, requirePatient, listSurgeries);
router.post('/surgeries', requireAuth, requirePatient, createSurgery);
router.patch('/surgeries/:id', requireAuth, requirePatient, idParamRule, validate, updateSurgery);
router.delete('/surgeries/:id', requireAuth, requirePatient, idParamRule, validate, deleteSurgery);

router.get('/transfusions', requireAuth, requirePatient, listTransfusions);
router.post('/transfusions', requireAuth, requirePatient, createTransfusion);
router.patch(
  '/transfusions/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  updateTransfusion,
);
router.delete(
  '/transfusions/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  deleteTransfusion,
);

router.get('/reports/health-summary', requireAuth, requirePatient, getHealthSummary);

export default router;
