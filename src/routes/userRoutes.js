import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { deleteMeRules } from '../validators/authValidators.js';
import { updateProfileRules } from '../validators/profileValidators.js';
import { getMe } from '../controllers/users/getMe.js';
import { deleteMe } from '../controllers/users/deleteMe.js';
import { getProfile } from '../controllers/profile/getProfile.js';
import { updateProfile } from '../controllers/profile/updateProfile.js';

// The account itself and the biodata
// Add each endpoint's validator rules between the checks and the controller, then validate.
const router = Router();

router.get('/users/me', requireAuth, getMe);
router.delete('/users/me', requireAuth, deleteMeRules, validate, deleteMe);

router.get('/profile', requireAuth, getProfile);
router.patch('/profile', requireAuth, updateProfileRules, validate, updateProfile);

export default router;
