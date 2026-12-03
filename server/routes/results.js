import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listResults } from '../controllers/examController.js';

const router = express.Router();
router.use(requireAuth, requireRole('student'));
router.get('/', listResults);

export default router;
