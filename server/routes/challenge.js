import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { evaluateClass, listChallenge } from '../controllers/challengeController.js';

const router = express.Router();
router.use(requireAuth);
router.get('/', listChallenge);
router.post('/:classCode/evaluation', requireRole('teacher'), evaluateClass);

export default router;
