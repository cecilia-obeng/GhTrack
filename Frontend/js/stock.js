const token = localStorage.getItem('ghtrackToken');

// Redirect users who are not logged in
if (!token) {
    window.location.href = 'index.html';
}

// Get the stock table body
const stockTableBody = document.getElementById('stockTableBody');

// Get stock history elements
const stockHistorySection = document.getElementById('stockHistorySection');
const stockHistoryTableBody = document.getElementById('stockHistoryTableBody');
const stockHistoryProductName = document.getElementById('stockHistoryProductName');

// Store the selected product ID
let selectedProductId = null;

// Store products retrieved from the backend
let currentProducts = [];

// Get stock form elements
const manageStockSection = document.getElementById('manageStockSection');
const manageStockForm = document.getElementById('manageStockForm');
const cancelStockButton = document.getElementById('cancelStockButton');
const stockProductName = document.getElementById('stockProductName');
const movementType = document.getElementById('movementType');
const quantityChange = document.getElementById('quantityChange');
const stockNotes = document.getElementById('stockNotes');
const stockFormMessage = document.getElementById('stockFormMessage');

// Load products and their stock information
async function loadStock() {
    try {
        const response = await fetch('https://ghtrack.onrender.com/api/products', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load stock information.');
        }

        stockTableBody.innerHTML = '';

        if (data.products.length === 0) {
            stockTableBody.innerHTML = `
                <tr>
                    <td colspan="5">No products found.</td>
                </tr>
            `;
            return;
        }

        currentProducts = data.products;

        data.products.forEach(product => {

            const stockStatus = product.quantity <= product.low_stock_threshold
                ? 'Low Stock'
                : 'In Stock';

            const row = document.createElement('tr');

            row.innerHTML = `
                <td>${product.product_name}</td>
                <td>${product.quantity}</td>
                <td>${product.low_stock_threshold}</td>
                <td>${stockStatus}</td>
                <td>
    <button class="manageStockButton" data-id="${product.product_id}">
        Manage Stock
    </button>

    <button class="viewHistoryButton" data-id="${product.product_id}">
        View History
    </button>
</td>
            `;

            stockTableBody.appendChild(row);
        });

    } catch (error) {
        console.error('Stock loading error:', error);

        stockTableBody.innerHTML = `
            <tr>
                <td colspan="5">Unable to load stock information.</td>
            </tr>
        `;
    }
}
// Close stock movement history
document.getElementById('closeHistoryButton').addEventListener('click', () => {
    document.getElementById('stockHistorySection').style.display = 'none';
});

// Load stock movement history for a product
async function loadStockHistory(productId) {

    try {
        const response = await fetch(
            `https://ghtrack.onrender.com/api/products/${productId}/stock-history`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load stock history.');
        }

        const product = currentProducts.find(
            item => item.product_id === productId
        );

        stockHistoryProductName.textContent =
            `Product: ${product ? product.product_name : data.product.product_name}`;

        stockHistoryTableBody.innerHTML = '';

        if (data.movements.length === 0) {
            stockHistoryTableBody.innerHTML = `
                <tr>
                    <td colspan="5">No stock movements recorded.</td>
                </tr>
            `;
        } else {
            data.movements.forEach(movement => {

                const row = document.createElement('tr');

                row.innerHTML = `
                    <td>${movement.movement_type}</td>
                    <td>${movement.quantity_change > 0 ? '+' : ''}${movement.quantity_change}</td>
                    <td>${new Date(movement.movement_date).toLocaleString()}</td>
                    <td>${movement.recorded_by}</td>
                    <td>${movement.notes || '-'}</td>
                `;

                stockHistoryTableBody.appendChild(row);
            });
        }

        stockHistorySection.style.display = 'block';

    } catch (error) {
        alert(error.message);
        console.error('Stock history error:', error);
    }
}

// Logout
document.getElementById('logoutButton').addEventListener('click', () => {
    localStorage.removeItem('ghtrackToken');
    window.location.href = 'index.html';
});
// Handle Manage Stock button clicks
stockTableBody.addEventListener('click', async (event) => {

    if (event.target.classList.contains('manageStockButton')) {

        selectedProductId = Number(event.target.dataset.id);

        const selectedProduct = currentProducts.find(
            product => product.product_id === selectedProductId
        );

        if (!selectedProduct) {
            alert('Product not found.');
            return;
        }

        stockProductName.value = selectedProduct.product_name;

        manageStockSection.style.display = 'block';

        stockFormMessage.textContent = '';

        manageStockForm.reset();

        stockProductName.value = selectedProduct.product_name;
    }
        // Handle View History button clicks
    if (event.target.classList.contains('viewHistoryButton')) {

        const productId = Number(event.target.dataset.id);

        await loadStockHistory(productId);

        stockHistorySection.scrollIntoView({
            behavior: 'smooth'
        });
    }
});

// Cancel stock management
cancelStockButton.addEventListener('click', () => {

    manageStockForm.reset();

    manageStockSection.style.display = 'none';

    stockFormMessage.textContent = '';

    selectedProductId = null;
});

// Submit stock movement
manageStockForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const movement = movementType.value;
    const quantity = Number(quantityChange.value);
    const notes = stockNotes.value.trim();
    

    if (!selectedProductId) {
        stockFormMessage.textContent = 'Please select a product.';
        return;
    }

    if (!Number.isInteger(quantity) || quantity === 0) {
        stockFormMessage.textContent = 'Enter a valid non-zero whole number.';
        return;
    }

    if (['purchase', 'return'].includes(movement) && quantity < 0) {
        stockFormMessage.textContent = 'Purchases and returns must increase stock.';
        return;
    }

    try {
        const response = await fetch(
            `https://ghtrack.onrender.com/api/products/${selectedProductId}/stock`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    movement_type: movement,
                    quantity_change: quantity,
                    notes: notes
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to update stock.');
        }

        alert(data.message);

        manageStockForm.reset();
        manageStockSection.style.display = 'none';
        stockFormMessage.textContent = '';
        selectedProductId = null;

        await loadStock();

    } catch (error) {
        stockFormMessage.textContent = error.message;
    }
});

// Load stock when the page opens
loadStock();