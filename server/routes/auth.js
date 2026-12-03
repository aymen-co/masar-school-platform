import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { login, me } from '../controllers/authController.js';

const router = express.Router();
router.post('/login', login);
router.get('/me', requireAuth, me);

export default router;
