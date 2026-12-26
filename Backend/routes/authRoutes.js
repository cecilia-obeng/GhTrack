import express from 'express';
import { loginUser } from '../controllers/authController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// User login route
router.post('/login', loginUser);

// Protected user profile route
router.get('/me', protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Authenticated user retrieved successfully.',
        user: req.user
    });
});

export default router;
