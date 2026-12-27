import db from '../config/db.js';

// Create a new category
export const createCategory = async (req, res) => {
    try {
        const { category_name } = req.body;
        const businessId = req.user.business_id;

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Category name is required.'
            });
        }

        const [existingCategory] = await db.execute(
            `SELECT category_id FROM categories
             WHERE business_id = ? AND category_name = ?`,
            [businessId, category_name.trim()]
        );

        if (existingCategory.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'This category already exists.'
            });
        }

        const [result] = await db.execute(
            `INSERT INTO categories (business_id, category_name)
             VALUES (?, ?)`,
            [businessId, category_name.trim()]
        );

        return res.status(201).json({
            success: true,
            message: 'Category created successfully.',
            category_id: result.insertId,
            category_name: category_name.trim()
        });

    } catch (error) {
        console.error('Category creation error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to create category.'
        });
    }
};
// Get all categories belonging to a business
export const getCategories = async (req, res) => {
    try {
        const businessId = req.user.business_id;

        const [categories] = await db.execute(
            `SELECT category_id, category_name
             FROM categories
             WHERE business_id = ?
             ORDER BY category_name ASC`,
            [businessId]
        );

        return res.status(200).json({
            success: true,
            message: 'Categories retrieved successfully.',
            total: categories.length,
            categories
        });

    } catch (error) {
        console.error('Category retrieval error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve categories.'
        });
    }
};