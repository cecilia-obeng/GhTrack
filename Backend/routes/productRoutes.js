import express from 'express';
import { 
    createProduct,
    getProducts,
    updateProduct,
    deleteProduct,
    manageStock,
    getStockHistory,
    getLowStockProducts
 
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
// Manage product stock
router.post('/:id/stock', protect, manageStock);
// Get products with low stock
router.get('/low-stock', protect, getLowStockProducts);
// Get stock movement history for a product
router.get('/:id/stock-history', protect, getStockHistory);

export default router;