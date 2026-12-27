import db from '../config/db.js';

// Create a new product
export const createProduct = async (req, res) => {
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
        const [result] = await db.execute(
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

        return res.status(201).json({
            success: true,
            message: 'Product created successfully.',
            product_id: result.insertId
        });

    } catch (error) {
        console.error('Product creation error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to create product.'
        });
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