import { Router } from 'express';
import { listHistory, toggleSavedAnalysis } from '../controllers/history.controller.js';
import { authenticateUser } from '../middleware/auth.js';

const router = Router();

router.use(authenticateUser);
router.get('/', listHistory);
router.patch('/:id/save', toggleSavedAnalysis);

export default router;
