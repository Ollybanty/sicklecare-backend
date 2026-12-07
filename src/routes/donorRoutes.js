import { Router } from 'express';
import { requireAuth, requirePatient } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamRule } from '../validators/commonValidators.js';
import { saveDonorProfile } from '../controllers/donors/saveDonorProfile.js';
import { getDonorProfile } from '../controllers/donors/getDonorProfile.js';
import { leaveDonorNetwork } from '../controllers/donors/leaveDonorNetwork.js';
import { searchDonors } from '../controllers/donors/searchDonors.js';
import { listDonorRequests } from '../controllers/donors/listDonorRequests.js';
import { requestDonor } from '../controllers/donors/requestDonor.js';
import { respondDonorRequest } from '../controllers/donors/respondDonorRequest.js';
import {
  listDonorRequestsRules,
  requestDonorRules,
  respondDonorRequestRules,
  saveDonorProfileRules,
  searchDonorsRules,
} from '../validators/donorValidators.js';

// The blood donor network
const router = Router();

router.put('/donors/me', requireAuth, saveDonorProfileRules, validate, saveDonorProfile);
router.get('/donors/me', requireAuth, getDonorProfile);
router.delete('/donors/me', requireAuth, leaveDonorNetwork);
router.get(
  '/donors/search',
  requireAuth,
  requirePatient,
  searchDonorsRules,
  validate,
  searchDonors,
);
router.get('/donor-requests', requireAuth, listDonorRequestsRules, validate, listDonorRequests);
router.post(
  '/donors/:id/requests',
  requireAuth,
  requirePatient,
  idParamRule,
  requestDonorRules,
  validate,
  requestDonor,
);
router.patch(
  '/donor-requests/:id',
  requireAuth,
  idParamRule,
  respondDonorRequestRules,
  validate,
  respondDonorRequest,
);

export default router;
