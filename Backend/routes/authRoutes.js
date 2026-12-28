import express from 'express';
import { loginUser, getCurrentUser } from '../controllers/authController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// User login route
router.post('/login', loginUser);

// Protected user profile route
router.get('/me', protect, getCurrentUser);

export default router;
