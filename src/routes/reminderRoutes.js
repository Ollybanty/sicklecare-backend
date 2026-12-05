import { Router } from 'express';
import { requireAuth, requirePatient } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamRule, paginationRules } from '../validators/commonValidators.js';
import {
  appointmentRules,
  listAppointmentsRules,
  listDosesRules,
  listMedicationsRules,
  markDoseRules,
  medicationRules,
} from '../validators/reminderValidators.js';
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
const router = Router();
const patient = [requireAuth, requirePatient];

router.get(
  '/medications',
  ...patient,
  paginationRules,
  listMedicationsRules,
  validate,
  listMedications,
);
router.post('/medications', ...patient, medicationRules(true), validate, createMedication);
// Before /medications/:id, or Express would read "doses" as an id
router.get('/medications/doses', ...patient, listDosesRules, validate, listDoses);
router.patch(
  '/medications/doses/:id',
  ...patient,
  idParamRule,
  markDoseRules,
  validate,
  markDoseTaken,
);
router.patch(
  '/medications/:id',
  ...patient,
  idParamRule,
  medicationRules(false),
  validate,
  updateMedication,
);
router.delete('/medications/:id', ...patient, idParamRule, validate, deleteMedication);

router.get(
  '/appointments',
  ...patient,
  paginationRules,
  listAppointmentsRules,
  validate,
  listAppointments,
);
router.post('/appointments', ...patient, appointmentRules(true), validate, createAppointment);
router.patch(
  '/appointments/:id',
  ...patient,
  idParamRule,
  appointmentRules(false),
  validate,
  updateAppointment,
);
router.delete('/appointments/:id', ...patient, idParamRule, validate, deleteAppointment);

export default router;
