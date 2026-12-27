import express from 'express';
import { createProduct } from '../controllers/productController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Create a product
router.post('/', protect, createProduct);

export default router;