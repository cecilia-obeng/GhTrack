import express from 'express';
import {
    registerBusiness,
    updateBusinessProfile
} from '../controllers/businessController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Business registration route
router.post('/register', registerBusiness);
router.put('/profile', protect, updateBusinessProfile);

export default router;