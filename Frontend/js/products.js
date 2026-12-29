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

// Load categories into the product form
async function loadCategories() {

    try {

        const response = await fetch('http://localhost:5000/api/categories', {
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
            throw new Error(data.message || 'Unable to load categories.');
        }

        const categorySelect = document.getElementById('productCategory');

        data.categories.forEach(category => {

            const option = document.createElement('option');

            option.value = category.category_id;
            option.textContent = category.category_name;

            categorySelect.appendChild(option);

        });

    } catch (error) {

        console.error('Category loading error:', error);
        alert(error.message);

    }

}

// Load categories when the page opens
loadCategories();

// Load products when the page opens
loadProducts();


// Logout functionality
document.getElementById('logoutButton').addEventListener('click', function () {

    localStorage.removeItem('ghtrackToken');

    window.location.href = 'index.html';

});
// Show the Add Product form
document.getElementById('addProductButton').addEventListener('click', function () {

    document.getElementById('addProductSection').style.display = 'block';

});

// Hide the Add Product form when Cancel is clicked
document.getElementById('cancelProductButton').addEventListener('click', function () {

    document.getElementById('addProductSection').style.display = 'none';

});
// Handle Add Product form submission
document.getElementById('addProductForm').addEventListener('submit', async function (event) {

    event.preventDefault();

    const productData = {
        product_name: document.getElementById('productName').value.trim(),
        description: document.getElementById('productDescription').value.trim(),
        category_id: document.getElementById('productCategory').value,
        cost_price: Number(document.getElementById('costPrice').value),
        selling_price: Number(document.getElementById('sellingPrice').value),
        quantity: Number(document.getElementById('productQuantity').value),
        low_stock_threshold: Number(document.getElementById('lowStockThreshold').value)
    };

    try {

        const response = await fetch('http://localhost:5000/api/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(productData)
        });

        const data = await response.json();

        if (response.status === 401) {
            localStorage.removeItem('ghtrackToken');
            window.location.href = 'index.html';
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to create product.');
        }

        alert('Product added successfully!');

        document.getElementById('addProductForm').reset();

        document.getElementById('addProductSection').style.display = 'none';

        loadProducts();

    } catch (error) {

        console.error('Product creation error:', error);
        alert(error.message);

    }

});