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
// Update an existing category
export const updateCategory = async (req, res) => {
    try {
        const categoryId = Number(req.params.id);
        const businessId = req.user.business_id;
        const { category_name } = req.body;

        // Validate category ID
        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category ID.'
            });
        }

        // Validate category name
        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Category name is required.'
            });
        }

        const newName = category_name.trim();

        // Check whether the category name already exists
        const [existingCategory] = await db.execute(
            `SELECT category_id FROM categories
             WHERE business_id = ?
             AND category_name = ?
             AND category_id != ?`,
            [businessId, newName, categoryId]
        );

        if (existingCategory.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'This category name already exists.'
            });
        }

        // Update the category
        const [result] = await db.execute(
            `UPDATE categories
             SET category_name = ?
             WHERE category_id = ?
             AND business_id = ?`,
            [newName, categoryId, businessId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Category not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Category updated successfully.',
            category_id: categoryId,
            category_name: newName
        });

    } catch (error) {
        console.error('Category update error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update category.'
        });
    }
};
// Delete an existing category
export const deleteCategory = async (req, res) => {
    try {
        const categoryId = Number(req.params.id);
        const businessId = req.user.business_id;

        // Validate category ID
        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category ID.'
            });
        }

        // Check whether the category exists
        const [categories] = await db.execute(
            `SELECT category_id FROM categories
             WHERE category_id = ? AND business_id = ?`,
            [categoryId, businessId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Category not found.'
            });
        }

        // Check whether products use this category
        const [products] = await db.execute(
            `SELECT product_id FROM products
             WHERE category_id = ? AND business_id = ?
             LIMIT 1`,
            [categoryId, businessId]
        );

        if (products.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete this category because it contains products.'
            });
        }

        // Delete the category
        await db.execute(
            `DELETE FROM categories
             WHERE category_id = ? AND business_id = ?`,
            [categoryId, businessId]
        );

        return res.status(200).json({
            success: true,
            message: 'Category deleted successfully.'
        });

    } catch (error) {
        console.error('Category deletion error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to delete category.'
        });
    }
};