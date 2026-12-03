import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createSchool, listSchools } from '../controllers/schoolController.js';

const router = express.Router();
router.use(requireAuth, requireRole('superadmin'));
router.get('/', listSchools);
router.post('/', createSchool);

export default router;
