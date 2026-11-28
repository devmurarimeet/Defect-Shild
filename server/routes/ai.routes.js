import { Router } from 'express';
import {
  analyzeBug,
  fixCode,
  approveCodeFix,
  reviewCode,
  generateTestCases,
  analyzeScreenshot,
  listConversations,
  createConversation,
  getConversationMessages,
  sendConversationMessage,
  deleteConversation,
} from '../controllers/ai.controller.js';
import { authenticateUser } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { uploadValidator } from '../middleware/uploadValidator.js';
import {
  analyzeBugSchema,
  fixCodeSchema,
  reviewCodeSchema,
  generateTestsSchema,
  createConversationSchema,
  sendMessageSchema,
} from '../validators/ai.validator.js';

const router = Router();

router.use(authenticateUser);

router.post('/analyze', aiRateLimiter, validateRequest(analyzeBugSchema), analyzeBug);
router.post('/fix', aiRateLimiter, validateRequest(fixCodeSchema), fixCode);
router.patch('/fix/:id/approve', approveCodeFix);
router.post('/review', aiRateLimiter, validateRequest(reviewCodeSchema), reviewCode);
router.post('/test-cases', aiRateLimiter, validateRequest(generateTestsSchema), generateTestCases);
router.post('/screenshot', aiRateLimiter, uploadValidator, analyzeScreenshot);

router.get('/chat/conversations', listConversations);
router.post('/chat/conversations', validateRequest(createConversationSchema), createConversation);
router.get('/chat/conversations/:id/messages', getConversationMessages);
router.post('/chat/conversations/:id/messages', aiRateLimiter, validateRequest(sendMessageSchema), sendConversationMessage);
router.delete('/chat/conversations/:id', deleteConversation);

export default router;
