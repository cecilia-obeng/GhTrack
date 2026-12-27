import express from 'express';
import {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory,
} from '../controllers/categoryController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Create a category (authentication required)
router.post('/', protect, createCategory);
// Get all categories belonging to the logged-in business
router.get('/', protect, getCategories);
// Update a category
router.put('/:id', protect, updateCategory);
//Delete a category
router.delete('/:id', protect, deleteCategory);
export default router;