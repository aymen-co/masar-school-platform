import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listChildren } from '../controllers/parentController.js';

const router = express.Router();
router.use(requireAuth, requireRole('parent'));
router.get('/children', listChildren);

export default router;
