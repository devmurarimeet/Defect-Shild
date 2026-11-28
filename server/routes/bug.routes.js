import { Router } from 'express';
import { listBugs, createBug, getBug, updateBug, deleteBug } from '../controllers/bug.controller.js';
import { authenticateUser } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createBugSchema, updateBugSchema } from '../validators/bug.validator.js';

const router = Router();

router.use(authenticateUser);
router.route('/').get(listBugs).post(validateRequest(createBugSchema), createBug);
router
  .route('/:id')
  .get(getBug)
  .patch(validateRequest(updateBugSchema), updateBug)
  .delete(deleteBug);

export default router;
