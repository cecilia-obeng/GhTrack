import express from 'express';
import {
    createCategory,
    getCategories
} from '../controllers/categoryController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Create a category (authentication required)
router.post('/', protect, createCategory);
// Get all categories belonging to the logged-in business
router.get('/', protect, getCategories);

export default router;