import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createHomework, listHomework } from '../controllers/homeworkController.js';

const router = express.Router();
router.use(requireAuth);
router.get('/', listHomework);
router.post('/', requireRole('teacher'), createHomework);

export default router;
