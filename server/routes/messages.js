import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listMessages, sendMessage } from '../controllers/messageController.js';

const router = express.Router();
router.use(requireAuth, requireRole('parent'));
router.get('/', listMessages);
router.post('/', sendMessage);

export default router;
