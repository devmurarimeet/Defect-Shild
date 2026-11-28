import { Router } from 'express';
import { updateProfile, changePassword } from '../controllers/user.controller.js';
import { authenticateUser } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { updateProfileSchema, changePasswordSchema } from '../validators/auth.validator.js';

const router = Router();

router.use(authenticateUser);
router.patch('/profile', validateRequest(updateProfileSchema), updateProfile);
router.patch('/password', validateRequest(changePasswordSchema), changePassword);

export default router;
