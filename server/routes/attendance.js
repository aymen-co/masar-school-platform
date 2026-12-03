import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listAttendance, markAttendance } from '../controllers/attendanceController.js';

const router = express.Router();
router.use(requireAuth, requireRole('teacher', 'schooladmin'));
router.get('/', listAttendance);
router.patch('/:studentId', markAttendance);

export default router;
