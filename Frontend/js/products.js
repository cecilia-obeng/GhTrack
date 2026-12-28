// Get the saved authentication token
const token = localStorage.getItem('ghtrackToken');

// Redirect users who are not logged in
if (!token) {
    window.location.href = 'index.html';
}

// Get the products table body
const productsTableBody = document.getElementById('productsTableBody');

// Load products from the backend
async function loadProducts() {

    try {

        const response = await fetch('http://localhost:5000/api/products', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.status === 401) {
            localStorage.removeItem('ghtrackToken');
            window.location.href = 'index.html';
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to retrieve products.');
        }

        // Clear the table
        productsTableBody.innerHTML = '';

        // Display products
        data.products.forEach(product => {

            const row = document.createElement('tr');

            const stockStatus = product.quantity <= product.low_stock_threshold
                ? 'Low Stock'
                : 'In Stock';

            row.innerHTML = `
                <td>${product.product_name}</td>
                <td>${product.category_name || 'Uncategorized'}</td>
                <td>GH₵ ${Number(product.cost_price).toFixed(2)}</td>
                <td>GH₵ ${Number(product.selling_price).toFixed(2)}</td>
                <td>${product.quantity}</td>
                <td>${stockStatus}</td>
                <td>Actions coming soon</td>
            `;

            productsTableBody.appendChild(row);

        });

    } catch (error) {

        console.error('Products error:', error);
        alert(error.message);

    }

}

// Load products when the page opens
loadProducts();


// Logout functionality
document.getElementById('logoutButton').addEventListener('click', function () {

    localStorage.removeItem('ghtrackToken');

    window.location.href = 'index.html';

});