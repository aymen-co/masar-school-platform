import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createExam, getExam, listExams, submitExam } from '../controllers/examController.js';

const router = express.Router();
router.use(requireAuth);
router.get('/', requireRole('teacher', 'student'), listExams);
router.post('/', requireRole('teacher'), createExam);
router.get('/:id', requireRole('teacher', 'student'), getExam);
router.post('/:id/submissions', requireRole('student'), submitExam);

export default router;
