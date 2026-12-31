// Get the saved authentication token
const token = localStorage.getItem('ghtrackToken');

// Check whether the user is logged in
if (!token) {
    window.location.href = 'index.html';
}

// Format currency
function formatCurrency(amount) {
    return 'GH₵ ' + Number(amount).toFixed(2);
}

// Fetch dashboard information
async function loadDashboard() {

    try {

        const response = await fetch('http://localhost:5000/api/dashboard', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        // Get the current user's business information
const userResponse = await fetch('http://localhost:5000/api/auth/me', {
    headers: {
        'Authorization': `Bearer ${token}`
    }
});

const userData = await userResponse.json();

// Display the business name
document.getElementById('businessWelcome').textContent =
    `Welcome back to ${userData.user.business_name}!`;

        // Check authentication
        if (response.status === 401) {
            localStorage.removeItem('ghtrackToken');
            window.location.href = 'index.html';
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load dashboard.');
        }

        // Get dashboard figures
        const dashboard = data.dashboard;

        // Display business figures
        document.getElementById('totalRevenue').textContent =
            formatCurrency(dashboard.total_revenue);

        document.getElementById('grossProfit').textContent =
            formatCurrency(dashboard.gross_profit);

        document.getElementById('netProfit').textContent =
            formatCurrency(dashboard.net_profit);

        document.getElementById('totalExpenses').textContent =
            formatCurrency(dashboard.total_expenses);

        document.getElementById('totalProducts').textContent =
            dashboard.total_products;

        document.getElementById('lowStockProducts').textContent =
            dashboard.low_stock_products;
  // Display business performance overview
const overviewMessage = document.getElementById('businessOverviewMessage');

overviewMessage.textContent =
    `Your business has generated ${formatCurrency(dashboard.total_revenue)} in revenue, with a net profit of ${formatCurrency(dashboard.net_profit)}. You currently have ${dashboard.total_products} products, with ${dashboard.low_stock_products} requiring restocking.`;          

    } catch (error) {

        console.error('Dashboard error:', error);
        alert(error.message);

    }

}

// Load dashboard when the page opens
loadDashboard();


// Logout functionality
document.getElementById('logoutButton').addEventListener('click', function () {

    localStorage.removeItem('ghtrackToken');

    window.location.href = 'index.html';

});