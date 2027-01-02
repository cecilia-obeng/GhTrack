// Get the saved authentication token
const token = localStorage.getItem('ghtrackToken');
// Track the product currently being edited
let editingProductId = null;

// Redirect users who are not logged in
if (!token) {
    window.location.href = 'index.html';
}

// Get the products table body
const productsTableBody = document.getElementById('productsTableBody');

// Load products from the backend
async function loadProducts() {

    try {

        const response = await fetch('https://ghtrack.onrender.com/api/products', {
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
                <td>
    <button class="editProductButton" data-id="${product.product_id}">
        Edit
    </button>

    <button class="deleteProductButton" data-id="${product.product_id}">
        Delete
    </button>
</td>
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

        const response = await fetch('https://ghtrack.onrender.com/api/categories', {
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

     const productData= {
        product_name: document.getElementById('productName').value.trim(),
        description: document.getElementById('productDescription').value.trim(),
        category_id: document.getElementById('productCategory').value,
        cost_price: Number(document.getElementById('costPrice').value),
        selling_price: Number(document.getElementById('sellingPrice').value),
        quantity: Number(document.getElementById('productQuantity').value),
        low_stock_threshold: Number(document.getElementById('lowStockThreshold').value)
    };

    try {

        const response = await fetch(
    editingProductId
        ? `https://ghtrack.onrender.com/api/products/${editingProductId}`
        : 'https://ghtrack.onrender.com/api/products',
    {
        method: editingProductId ? 'PUT' : 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
    }
);

        const data = await response.json();

        if (response.status === 401) {
            localStorage.removeItem('ghtrackToken');
            window.location.href = 'index.html';
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to create product.');
        }

        alert(
    editingProductId
        ? 'Product updated successfully!'
        : 'Product added successfully!'
);

// Reset editing mode
editingProductId = null;

        document.getElementById('addProductForm').reset();

        document.getElementById('addProductSection').style.display = 'none';

        loadProducts();

    } catch (error) {

        console.error('Product creation error:', error);
        alert(error.message);

    }

});

// Handle Edit button clicks
document.getElementById('productsTableBody').addEventListener('click', async function (event) {

    const editButton = event.target.closest('.editProductButton');

    if (!editButton) {
        return;
    }

    const productId = editButton.dataset.id;

    try {

        const response = await fetch('https://ghtrack.onrender.com/api/products', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to retrieve product details.');
        }

        const product = data.products.find(
            item => item.product_id == productId
        );

        if (!product) {
            throw new Error('Product not found.');
        }
        // Store the ID of the product being edited
editingProductId = product.product_id;

        document.getElementById('productName').value = product.product_name;
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productCategory').value = product.category_id || '';
        document.getElementById('costPrice').value = product.cost_price;
        document.getElementById('sellingPrice').value = product.selling_price;
        document.getElementById('productQuantity').value = product.quantity;
        document.getElementById('lowStockThreshold').value = product.low_stock_threshold;

        document.getElementById('addProductSection').style.display = 'block';

    } catch (error) {

        console.error('Edit product error:', error);
        alert(error.message);

    }

});
// Handle Delete button clicks
document.getElementById('productsTableBody').addEventListener('click', async function (event) {

    const deleteButton = event.target.closest('.deleteProductButton');

    if (!deleteButton) {
        return;
    }

    const productId = deleteButton.dataset.id;

    // Ask for confirmation before deleting
    const confirmDelete = confirm(
        'Are you sure you want to delete this product?'
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(`https://ghtrack.onrender.com/api/products/${productId}`, {
            method: 'DELETE',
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
            throw new Error(data.message || 'Unable to delete product.');
        }

        alert('Product deleted successfully!');

        loadProducts();

    } catch (error) {

        console.error('Delete product error:', error);
        alert(error.message);

    }

});