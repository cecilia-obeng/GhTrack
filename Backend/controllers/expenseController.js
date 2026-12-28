import db from '../config/db.js';

export const createExpense = async (req, res) => {
    const businessId = req.user.business_id;
    const userId = req.user.user_id;

    const {
        expense_name,
        description,
        amount,
        expense_date
    } = req.body;

    // Validate expense name
    if (!expense_name || typeof expense_name !== 'string' || !expense_name.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Expense name is required.'
        });
    }

    // Validate expense amount
    if (
        amount === undefined ||
        amount === null ||
        amount === '' ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: 'Enter a valid expense amount greater than zero.'
        });
    }

    try {
        const [result] = await db.query(
            `INSERT INTO expenses
             (business_id, user_id, expense_name, description, amount, expense_date)
             VALUES (?, ?, ?, ?, ?, COALESCE(?, CURDATE()))`,
            [
                businessId,
                userId,
                expense_name.trim(),
                description?.trim() || null,
                Number(amount),
                expense_date || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Expense recorded successfully.',
            expense: {
                expense_id: result.insertId,
                expense_name: expense_name.trim(),
                description: description?.trim() || null,
                amount: Number(amount),
                expense_date: expense_date || 'Current date'
            }
        });

    } catch (error) {
        console.error('Expense creation error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to record expense.'
        });
    }
};
export const getExpenses = async (req, res) => {
    const businessId = req.user.business_id;

    try {
        const [expenses] = await db.query(
            `SELECT
                e.expense_id,
                e.expense_name,
                e.description,
                e.amount,
                e.expense_date,
                e.created_at,
                u.full_name AS recorded_by
             FROM expenses e
             JOIN users u ON e.user_id = u.user_id
             WHERE e.business_id = ?
             ORDER BY e.expense_date DESC, e.created_at DESC`,
            [businessId]
        );

        return res.status(200).json({
            success: true,
            message: 'Expense history retrieved successfully.',
            total: expenses.length,
            expenses
        });

    } catch (error) {
        console.error('Expense history error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve expense history.'
        });
    }
};