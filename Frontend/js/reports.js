// Check authentication token
const token = localStorage.getItem('ghtrackToken');

if (!token) {
    window.location.href = 'index.html';
}

// Format amounts in Ghana Cedis
function formatCurrency(amount) {
    return `GH₵ ${Number(amount).toFixed(2)}`;
}

// Load financial summary
async function loadFinancialSummary() {
    try {
        const response = await fetch('https://ghtrack.onrender.com/api/dashboard', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load financial summary.');
        }

        const summary = data.dashboard;

        document.getElementById('reportRevenue').textContent =
            formatCurrency(summary.total_revenue);

        document.getElementById('reportCOGS').textContent =
            formatCurrency(summary.total_cogs);

        document.getElementById('reportGrossProfit').textContent =
            formatCurrency(summary.gross_profit);

        document.getElementById('reportExpenses').textContent =
            formatCurrency(summary.total_expenses);

        document.getElementById('reportNetProfit').textContent =
            formatCurrency(summary.net_profit);

        document.getElementById('reportLowStock').textContent =
            summary.low_stock_products;

    } catch (error) {
        console.error('Financial summary error:', error);
        alert(error.message);
    }
}

// Load low-stock products
async function loadLowStockReport() {
    const tableBody = document.getElementById('lowStockTableBody');

    try {
        const response = await fetch('https://ghtrack.onrender.com/api/products/low-stock', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load low-stock products.');
        }

        tableBody.replaceChildren();

        if (data.products.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');

            cell.colSpan = 4;
            cell.textContent = 'No low-stock products found.';

            row.appendChild(cell);
            tableBody.appendChild(row);

            return;
        }

        data.products.forEach(product => {
            const row = document.createElement('tr');

            const productCell = document.createElement('td');
            const quantityCell = document.createElement('td');
            const thresholdCell = document.createElement('td');
            const statusCell = document.createElement('td');

            productCell.textContent = product.product_name;
            quantityCell.textContent = product.quantity;
            thresholdCell.textContent = product.low_stock_threshold;
            statusCell.textContent = 'Low Stock';

            row.append(
                productCell,
                quantityCell,
                thresholdCell,
                statusCell
            );

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error('Low-stock report error:', error);

        tableBody.replaceChildren();

        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 4;
        cell.textContent = 'Unable to load low-stock products.';

        row.appendChild(cell);
        tableBody.appendChild(row);
    }
}

// Load reports when the page opens
loadFinancialSummary();
loadLowStockReport();