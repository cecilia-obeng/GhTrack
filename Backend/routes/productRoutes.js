import express from 'express';
import { 
    createProduct,
    getProducts,
    updateProduct
 
}from '../controllers/productController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Create a product
router.post('/', protect, createProduct);
//Get all products
router.get('/', protect, getProducts);
//Update a product
router.put('/:id', protect, updateProduct);

export default router;