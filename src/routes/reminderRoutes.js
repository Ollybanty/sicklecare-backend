import { Router } from 'express';
import { requireAuth, requirePatient } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamRule } from '../validators/commonValidators.js';
import { listMedications } from '../controllers/medications/listMedications.js';
import { createMedication } from '../controllers/medications/createMedication.js';
import { listDoses } from '../controllers/medications/listDoses.js';
import { markDoseTaken } from '../controllers/medications/markDoseTaken.js';
import { updateMedication } from '../controllers/medications/updateMedication.js';
import { deleteMedication } from '../controllers/medications/deleteMedication.js';
import { listAppointments } from '../controllers/appointments/listAppointments.js';
import { createAppointment } from '../controllers/appointments/createAppointment.js';
import { updateAppointment } from '../controllers/appointments/updateAppointment.js';
import { deleteAppointment } from '../controllers/appointments/deleteAppointment.js';

// Medications, doses and appointments
// Add each endpoint's validator rules between the checks and the controller, then validate.
const router = Router();

router.get('/medications', requireAuth, requirePatient, listMedications);
router.post('/medications', requireAuth, requirePatient, createMedication);
router.get('/medications/doses', requireAuth, requirePatient, listDoses);
router.patch(
  '/medications/doses/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  markDoseTaken,
);
router.patch(
  '/medications/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  updateMedication,
);
router.delete(
  '/medications/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  deleteMedication,
);

router.get('/appointments', requireAuth, requirePatient, listAppointments);
router.post('/appointments', requireAuth, requirePatient, createAppointment);
router.patch(
  '/appointments/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  updateAppointment,
);
router.delete(
  '/appointments/:id',
  requireAuth,
  requirePatient,
  idParamRule,
  validate,
  deleteAppointment,
);

export default router;
