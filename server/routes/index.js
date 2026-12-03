import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { overview } from '../controllers/schoolController.js';

import authRoutes from './auth.js';
import schoolRoutes from './schools.js';
import peopleRoutes from './people.js';
import homeworkRoutes from './homework.js';
import examRoutes from './exams.js';
import resultRoutes from './results.js';
import attendanceRoutes from './attendance.js';
import challengeRoutes from './challenge.js';
import notificationRoutes from './notifications.js';
import parentRoutes from './parent.js';
import messageRoutes from './messages.js';
import coachRoutes from './coach.js';
import reportRoutes from './reports.js';

const router = express.Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', authRoutes);
router.use('/schools', schoolRoutes);
router.get('/overview', requireAuth, requireRole('superadmin'), overview);
router.use('/', peopleRoutes);
router.use('/homework', homeworkRoutes);
router.use('/exams', examRoutes);
router.use('/results', resultRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/challenge', challengeRoutes);
router.use('/notifications', notificationRoutes);
router.use('/parent', parentRoutes);
router.use('/messages', messageRoutes);
router.use('/coach', coachRoutes);
router.use('/reports', reportRoutes);

export default router;
