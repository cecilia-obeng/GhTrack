import db from '../config/db.js';

export const getDashboardSummary = async (req, res) => {
    const businessId = req.user.business_id;

    try {
        const [results] = await db.query(
            `SELECT
                (SELECT COALESCE(SUM(total_amount), 0)
                 FROM sales
                 WHERE business_id = ?) AS total_revenue,

                (SELECT COALESCE(SUM(quantity * unit_cost), 0)
                 FROM sale_items
                 WHERE business_id = ?) AS total_cogs,

                (SELECT COALESCE(SUM(amount), 0)
                 FROM expenses
                 WHERE business_id = ?) AS total_expenses,

                (SELECT COUNT(*)
                 FROM products
                 WHERE business_id = ?) AS total_products,

                (SELECT COUNT(*)
                 FROM products
                 WHERE business_id = ?
                 AND quantity <= low_stock_threshold) AS low_stock_products`,
            [
                businessId,
                businessId,
                businessId,
                businessId,
                businessId
            ]
        );

        const summary = results[0];

        const revenue = Number(summary.total_revenue);
        const cogs = Number(summary.total_cogs);
        const expenses = Number(summary.total_expenses);

        const grossProfit = revenue - cogs;
        const netProfit = grossProfit - expenses;

        return res.status(200).json({
            success: true,
            message: 'Dashboard summary retrieved successfully.',
            dashboard: {
                total_revenue: revenue,
                total_cogs: cogs,
                gross_profit: grossProfit,
                total_expenses: expenses,
                net_profit: netProfit,
                total_products: summary.total_products,
                low_stock_products: summary.low_stock_products
            }
        });

    } catch (error) {
        console.error('Dashboard error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve dashboard summary.'
        });
    }
};