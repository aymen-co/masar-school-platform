import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listMessages, sendMessage } from '../controllers/coachController.js';

const router = express.Router();
router.use(requireAuth, requireRole('student'));
router.get('/messages', listMessages);
router.post('/messages', sendMessage);

export default router;
