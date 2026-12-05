import { Router } from 'express';
import { requireAuth, requirePatient } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamRule, paginationRules } from '../validators/commonValidators.js';
import {
  admissionRules,
  surgeryRules,
  transfusionRules,
} from '../validators/medicalHistoryValidators.js';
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

// Medical history: the same four routes for each table. true means the create rules.
const patient = [requireAuth, requirePatient];

router.get('/admissions', ...patient, paginationRules, validate, listAdmissions);
router.post('/admissions', ...patient, admissionRules(true), validate, createAdmission);
router.patch(
  '/admissions/:id',
  ...patient,
  idParamRule,
  admissionRules(false),
  validate,
  updateAdmission,
);
router.delete('/admissions/:id', ...patient, idParamRule, validate, deleteAdmission);

router.get('/surgeries', ...patient, paginationRules, validate, listSurgeries);
router.post('/surgeries', ...patient, surgeryRules(true), validate, createSurgery);
router.patch(
  '/surgeries/:id',
  ...patient,
  idParamRule,
  surgeryRules(false),
  validate,
  updateSurgery,
);
router.delete('/surgeries/:id', ...patient, idParamRule, validate, deleteSurgery);

router.get('/transfusions', ...patient, paginationRules, validate, listTransfusions);
router.post('/transfusions', ...patient, transfusionRules(true), validate, createTransfusion);
router.patch(
  '/transfusions/:id',
  ...patient,
  idParamRule,
  transfusionRules(false),
  validate,
  updateTransfusion,
);
router.delete('/transfusions/:id', ...patient, idParamRule, validate, deleteTransfusion);

router.get('/reports/health-summary', requireAuth, requirePatient, getHealthSummary);

export default router;
