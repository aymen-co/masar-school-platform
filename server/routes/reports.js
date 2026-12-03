import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { attendanceReport } from '../controllers/reportController.js';

const router = express.Router();
router.use(requireAuth, requireRole('schooladmin', 'teacher'));
router.get('/attendance', attendanceReport);

export default router;
