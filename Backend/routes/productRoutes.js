import express from 'express';
import { 
    createProduct,
    getProducts,
    updateProduct,
    deleteProduct
 
}from '../controllers/productController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Create a product
router.post('/', protect, createProduct);
//Get all products
router.get('/', protect, getProducts);
//Update a product
router.put('/:id', protect, updateProduct);
// Delete a product
router.delete('/:id', protect, deleteProduct);

export default router;