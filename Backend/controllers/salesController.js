import db from '../config/db.js';

export const createSale = async (req, res) => {
    const businessId = req.user.business_id;
    const userId = req.user.user_id;

    const { items, payment_method } = req.body;

    // Validate sale details
    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'At least one product is required for a sale.'
        });
    }

    if (!payment_method || typeof payment_method !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'A valid payment method is required.'
        });
    }
    
    // Validate product IDs and quantities
    for (const item of items) {
        if (
            !Number.isInteger(Number(item.product_id)) ||
            Number(item.product_id) <= 0 ||
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Each product must have a valid ID and positive whole-number quantity.'
            });
        }
    }

    // Combine duplicate products in the same sale
    const productQuantities = new Map();

    for (const item of items) {
        const productId = Number(item.product_id);
        const quantity = Number(item.quantity);

        productQuantities.set(
            productId,
            (productQuantities.get(productId) || 0) + quantity
        );
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        let totalAmount = 0;
        const saleItems = [];

        // Check products and calculate the sale total
        for (const [productId, quantity] of productQuantities) {
            const [products] = await connection.query(
                `SELECT product_id, product_name, quantity,
                        cost_price, selling_price
                 FROM products
                 WHERE product_id = ? AND business_id = ?
                 FOR UPDATE`,
                [productId, businessId]
            );

            if (products.length === 0) {
                throw new Error(`Product with ID ${productId} was not found.`);
            }

            const product = products[0];

            if (product.quantity < quantity) {
                throw new Error(
                    `Insufficient stock for ${product.product_name}. Available stock: ${product.quantity}.`
                );
            }

            const unitPrice = Number(product.selling_price);
            const unitCost = Number(product.cost_price);

            totalAmount += unitPrice * quantity;

            saleItems.push({
                product_id: productId,
                quantity,
                unit_price: unitPrice,
                unit_cost: unitCost,
                product_name: product.product_name
            });
        }

        // Create the sale record
        const [saleResult] = await connection.query(
            `INSERT INTO sales
             (business_id, user_id, total_amount, payment_method)
             VALUES (?, ?, ?, ?)`,
            [businessId, userId, totalAmount, payment_method.trim()]
        );

        const saleId = saleResult.insertId;

        // Save sale items, reduce stock and record stock movements
        for (const item of saleItems) {
            await connection.query(
                `INSERT INTO sale_items
                 (business_id, sale_id, product_id, quantity, unit_price, unit_cost)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    businessId,
                    saleId,
                    item.product_id,
                    item.quantity,
                    item.unit_price,
                    item.unit_cost
                ]
            );

            await connection.query(
                `UPDATE products
                 SET quantity = quantity - ?
                 WHERE product_id = ? AND business_id = ?`,
                [item.quantity, item.product_id, businessId]
            );

            await connection.query(
                `INSERT INTO stock_movements
                 (business_id, product_id, user_id, movement_type,
                  quantity_change, notes)
                 VALUES (?, ?, ?, 'sale', ?, ?)`,
                [
                    businessId,
                    item.product_id,
                    userId,
                    -item.quantity,
                    `Stock reduced from sale #${saleId}`
                ]
            );
        }

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: 'Sale recorded successfully.',
            sale: {
                sale_id: saleId,
                total_amount: totalAmount,
                payment_method,
                items: saleItems
            }
        });

    } catch (error) {
        await connection.rollback();

        return res.status(400).json({
            success: false,
            message: error.message || 'Unable to record sale.'
        });

    } finally {
        connection.release();
    }
};
export const getSales = async (req, res) => {
    const businessId = req.user.business_id;

    try {
        // Retrieve sales belonging to the logged-in business
        const [sales] = await db.query(
            `SELECT
                s.sale_id,
                s.total_amount,
                s.payment_method,
                s.sale_date,
                u.full_name AS recorded_by
             FROM sales s
             JOIN users u
                 ON s.user_id = u.user_id
                 AND s.business_id = u.business_id
             WHERE s.business_id = ?
             ORDER BY s.sale_date DESC`,
            [businessId]
        );

        // Retrieve items belonging to these sales
        if (sales.length > 0) {
            const saleIds = sales.map(sale => sale.sale_id);
            const placeholders = saleIds.map(() => '?').join(',');

            const [items] = await db.query(
                `SELECT
                    si.sale_id,
                    si.product_id,
                    p.product_name,
                    si.quantity,
                    si.unit_price,
                    si.unit_cost
                 FROM sale_items si
                 JOIN products p
                     ON si.product_id = p.product_id
                     AND si.business_id = p.business_id
                 WHERE si.business_id = ?
                 AND si.sale_id IN (${placeholders})`,
                [businessId, ...saleIds]
            );

            // Attach items to their respective sales
            sales.forEach(sale => {
                sale.items = items.filter(
                    item => item.sale_id === sale.sale_id
                );
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Sales history retrieved successfully.',
            total: sales.length,
            sales
        });

    } catch (error) {
        console.error('Sales history error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve sales history.'
        });
    }
};