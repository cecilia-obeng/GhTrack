import db from '../config/db.js';

// Create a new product
export const createProduct = async (req, res) => {

    const connection = await db.getConnection();
    try {
        const {
            product_name,
            category_id,
            description,
            cost_price,
            selling_price,
            quantity,
            low_stock_threshold
        } = req.body;

        const businessId = req.user.business_id;
        
        const userId = req.user.user_id;
        
        

        // Validate required fields
        if (
            !product_name ||
            !product_name.trim() ||
            cost_price === undefined ||
            selling_price === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Product name, cost price and selling price are required.'
            });
        }

        // Validate prices
        if (
            !Number.isFinite(Number(cost_price)) ||
            !Number.isFinite(Number(selling_price)) ||
            Number(cost_price) < 0 ||
            Number(selling_price) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Enter valid product prices.'
            });
        }

        // Validate quantity
        const productQuantity = quantity === undefined ? 0 : Number(quantity);

        if (!Number.isInteger(productQuantity) || productQuantity < 0) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a non-negative whole number.'
            });
        }

        // Validate low-stock threshold
        const stockThreshold = low_stock_threshold === undefined
            ? 5
            : Number(low_stock_threshold);

        if (!Number.isInteger(stockThreshold) || stockThreshold < 0) {
            return res.status(400).json({
                success: false,
                message: 'Low-stock threshold must be a non-negative whole number.'
            });
        }

        // Check category belongs to this business
        if (category_id !== undefined && category_id !== null) {
            const [categories] = await db.execute(
                `SELECT category_id FROM categories
                 WHERE category_id = ? AND business_id = ?`,
                [category_id, businessId]
            );

            if (categories.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid category selected.'
                });
            }
        }

        // Insert product into database
        await connection.beginTransaction();
        const [result] = await connection.execute(
            `INSERT INTO products
            (
                business_id,
                category_id,
                product_name,
                description,
                cost_price,
                selling_price,
                quantity,
                low_stock_threshold
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                businessId,
                category_id || null,
                product_name.trim(),
                description || null,
                Number(cost_price),
                Number(selling_price),
                productQuantity,
                stockThreshold
            ]
        );
                // Record opening stock
        if (productQuantity > 0) {
            await connection.execute(
                `INSERT INTO stock_movements
                (business_id, product_id, user_id, movement_type, quantity_change, notes)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    businessId,
                    result.insertId,
                    userId,
                    'adjustment',
                    productQuantity,
                    'Opening stock - initial product quantity.'
                ]
            );
        }
        await connection.commit();

        return res.status(201).json({
            success: true,
            message: 'Product created successfully.',
            product_id: result.insertId
        });

    } catch (error) {
                await connection.rollback();
        console.error('Product creation error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to create product.'
        });
    }

    finally {
        connection.release();
    }
};
// Get all products belonging to a business
export const getProducts = async (req, res) => {
    try {
        const businessId = req.user.business_id;

        const [products] = await db.execute(
            `SELECT
                p.product_id,
                p.product_name,
                p.description,
                p.cost_price,
                p.selling_price,
                p.quantity,
                p.low_stock_threshold,
                p.category_id,
                c.category_name,
                p.created_at
             FROM products p
             LEFT JOIN categories c
                ON p.category_id = c.category_id
                AND p.business_id = c.business_id
             WHERE p.business_id = ?
             ORDER BY p.created_at DESC`,
            [businessId]
        );

        return res.status(200).json({
            success: true,
            message: 'Products retrieved successfully.',
            total: products.length,
            products
        });

    } catch (error) {
        console.error('Product retrieval error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve products.'
        });
    }
};
// Update an existing product
export const updateProduct = async (req, res) => {
    try {
        const productId = Number(req.params.id);
        const businessId = req.user.business_id;

        const {
            product_name,
            category_id,
            description,
            cost_price,
            selling_price,
            low_stock_threshold
        } = req.body;

        // Validate product ID
        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        // Check whether the product exists
        const [products] = await db.execute(
            `SELECT product_id FROM products
             WHERE product_id = ? AND business_id = ?`,
            [productId, businessId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        // Validate required fields
        if (
            !product_name ||
            !product_name.trim() ||
            cost_price === undefined ||
            selling_price === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Product name, cost price and selling price are required.'
            });
        }

        // Validate prices
        if (
            !Number.isFinite(Number(cost_price)) ||
            !Number.isFinite(Number(selling_price)) ||
            Number(cost_price) < 0 ||
            Number(selling_price) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Enter valid product prices.'
            });
        }

        // Validate low-stock threshold
        if (
            low_stock_threshold !== undefined &&
            (!Number.isInteger(Number(low_stock_threshold)) ||
             Number(low_stock_threshold) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Low-stock threshold must be a non-negative whole number.'
            });
        }

        // Check whether the category belongs to this business
        if (category_id !== undefined && category_id !== null) {
            const [categories] = await db.execute(
                `SELECT category_id FROM categories
                 WHERE category_id = ? AND business_id = ?`,
                [category_id, businessId]
            );

            if (categories.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid category selected.'
                });
            }
        }

        // Update product details
        await db.execute(
            `UPDATE products
             SET product_name = ?,
                 category_id = ?,
                 description = ?,
                 cost_price = ?,
                 selling_price = ?,
                 low_stock_threshold = ?
             WHERE product_id = ? AND business_id = ?`,
            [
                product_name.trim(),
                category_id || null,
                description || null,
                Number(cost_price),
                Number(selling_price),
                low_stock_threshold === undefined
                    ? 5
                    : Number(low_stock_threshold),
                productId,
                businessId
            ]
        );

        return res.status(200).json({
            success: true,
            message: 'Product updated successfully.',
            product_id: productId
        });

    } catch (error) {
        console.error('Product update error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update product.'
        });
    }
};
// Delete an existing product
export const deleteProduct = async (req, res) => {
    try {
        const productId = Number(req.params.id);
        const businessId = req.user.business_id;

        // Validate product ID
        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        // Check whether the product exists
        const [products] = await db.execute(
            `SELECT product_id FROM products
             WHERE product_id = ? AND business_id = ?`,
            [productId, businessId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        // Check whether the product has sales history
        const [sales] = await db.execute(
            `SELECT sale_item_id FROM sale_items
             WHERE product_id = ? AND business_id = ?
             LIMIT 1`,
            [productId, businessId]
        );

        if (sales.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'This product cannot be deleted because it has sales history.'
            });
        }

        // Check whether the product has stock movement history
        const [movements] = await db.execute(
            `SELECT movement_id FROM stock_movements
             WHERE product_id = ? AND business_id = ?
             LIMIT 1`,
            [productId, businessId]
        );

        if (movements.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'This product cannot be deleted because it has stock movement history.'
            });
        }

        // Delete the product
        await db.execute(
            `DELETE FROM products
             WHERE product_id = ? AND business_id = ?`,
            [productId, businessId]
        );

        return res.status(200).json({
            success: true,
            message: 'Product deleted successfully.'
        });

    } catch (error) {
        console.error('Product deletion error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to delete product.'
        });
    }
};
// Manage product stock
export const manageStock = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const productId = Number(req.params.id);
        const businessId = req.user.business_id;
        const userId = req.user.user_id;

        const { movement_type, quantity_change, notes } = req.body;

        // Validate product ID
        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        // Validate movement type
        const allowedTypes = ['purchase', 'adjustment', 'return'];

        if (!allowedTypes.includes(movement_type)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid stock movement type.'
            });
        }

        // Validate quantity change
        if (
            !Number.isInteger(quantity_change) ||
            quantity_change === 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Quantity change must be a non-zero whole number.'
            });
        }

        // Purchases and returns must increase stock
        if (
            ['purchase', 'return'].includes(movement_type) &&
            quantity_change < 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Purchases and returns must increase stock.'
            });
        }

        await connection.beginTransaction();

        // Find product and lock its record during the transaction
        const [products] = await connection.execute(
            `SELECT quantity FROM products
             WHERE product_id = ? AND business_id = ?
             FOR UPDATE`,
            [productId, businessId]
        );

        if (products.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        const currentQuantity = products[0].quantity;
        const newQuantity = currentQuantity + quantity_change;

        // Prevent negative stock
        if (newQuantity < 0) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: 'Insufficient stock. Stock quantity cannot be negative.'
            });
        }

        // Update product quantity
        await connection.execute(
            `UPDATE products
             SET quantity = ?
             WHERE product_id = ? AND business_id = ?`,
            [newQuantity, productId, businessId]
        );

        // Record stock movement
        await connection.execute(
            `INSERT INTO stock_movements
             (business_id, product_id, user_id, movement_type,
              quantity_change, notes)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                businessId,
                productId,
                userId,
                movement_type,
                quantity_change,
                notes || null
            ]
        );

        await connection.commit();

        return res.status(200).json({
            success: true,
            message: 'Stock updated successfully.',
            previous_quantity: currentQuantity,
            quantity_change,
            new_quantity: newQuantity
        });

    } catch (error) {
        await connection.rollback();

        console.error('Stock management error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update stock.'
        });

    } finally {
        connection.release();
    }
};
// Get stock movement history for a product
export const getStockHistory = async (req, res) => {
    try {
        const productId = Number(req.params.id);
        const businessId = req.user.business_id;

        // Validate product ID
        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        // Check whether the product belongs to this business
        const [products] = await db.execute(
            `SELECT product_id, product_name
             FROM products
             WHERE product_id = ? AND business_id = ?`,
            [productId, businessId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        // Retrieve stock movement history
        const [movements] = await db.execute(
            `SELECT
                sm.movement_id,
                sm.movement_type,
                sm.quantity_change,
                sm.notes,
                sm.movement_date,
                u.full_name AS recorded_by
             FROM stock_movements sm
             INNER JOIN users u
                ON sm.user_id = u.user_id
             WHERE sm.product_id = ?
             AND sm.business_id = ?
             ORDER BY sm.movement_date DESC`,
            [productId, businessId]
        );

        return res.status(200).json({
            success: true,
            message: 'Stock history retrieved successfully.',
            product: products[0],
            total_movements: movements.length,
            movements
        });

    } catch (error) {
        console.error('Stock history error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve stock history.'
        });
    }
};
// Get products with low stock
export const getLowStockProducts = async (req, res) => {
    try {
        const businessId = req.user.business_id;

        const [products] = await db.execute(
            `SELECT
                p.product_id,
                p.product_name,
                p.quantity,
                p.low_stock_threshold,
                c.category_name
             FROM products p
             LEFT JOIN categories c
                ON p.category_id = c.category_id
                AND p.business_id = c.business_id
             WHERE p.business_id = ?
             AND p.quantity <= p.low_stock_threshold
             ORDER BY p.quantity ASC`,
            [businessId]
        );

        return res.status(200).json({
            success: true,
            message: 'Low-stock products retrieved successfully.',
            total: products.length,
            products
        });

    } catch (error) {
        console.error('Low-stock retrieval error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve low-stock products.'
        });
    }
};