import { Router } from 'express';
import { getDashboardOverview, getDetailedAnalytics } from '../controllers/analytics.controller.js';
import { authenticateUser } from '../middleware/auth.js';

const router = Router();

router.use(authenticateUser);
router.get('/overview', getDashboardOverview);
router.get('/detailed', getDetailedAnalytics);

export default router;
