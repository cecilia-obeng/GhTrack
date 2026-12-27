import express from 'express';
import { createCategory } from '../controllers/categoryController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Create a category (authentication required)
router.post('/', protect, createCategory);

export default router;