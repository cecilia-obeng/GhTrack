import express from 'express';
import { 
    createProduct,
    getProducts
 
}from '../controllers/productController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Create a product
router.post('/', protect, createProduct);
//Get all products
router.get('/', protect, getProducts);

export default router;