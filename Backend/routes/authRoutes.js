import express from 'express';
import {
    loginUser,
    getCurrentUser,
    updateAccountProfile,
    changePassword
} from '../controllers/authController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// User login route
router.post('/login', loginUser);

// Protected user profile route
router.get('/me', protect, getCurrentUser);
// Update authenticated user's account details
router.put('/profile', protect, updateAccountProfile);
// Change authenticated user's password
router.put('/change-password', protect, changePassword);

export default router;
