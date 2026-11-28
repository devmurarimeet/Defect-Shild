import { Router } from 'express';
import {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
} from '../controllers/project.controller.js';
import { authenticateUser } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createProjectSchema, updateProjectSchema } from '../validators/project.validator.js';

const router = Router();

router.use(authenticateUser);
router.route('/').get(listProjects).post(validateRequest(createProjectSchema), createProject);
router
  .route('/:id')
  .get(getProject)
  .patch(validateRequest(updateProjectSchema), updateProject)
  .delete(deleteProject);

export default router;
