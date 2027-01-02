// Get authentication token
const token = localStorage.getItem('ghtrackToken');

// Redirect to login if token is missing
if (!token) {
    window.location.href = 'index.html';
}

// Get Sales page elements
const recordSaleButton = document.getElementById('recordSaleButton');
const recordSaleSection = document.getElementById('recordSaleSection');
const recordSaleForm = document.getElementById('recordSaleForm');
const cancelSaleButton = document.getElementById('cancelSaleButton');
const saleProduct = document.getElementById('saleProduct');
const saleQuantity = document.getElementById('saleQuantity');
const saleItemsTableBody = document.getElementById('saleItemsTableBody');
const saleTotal = document.getElementById('saleTotal');
const paymentMethod = document.getElementById('paymentMethod');
const saleFormMessage = document.getElementById('saleFormMessage');
const salesTableBody = document.getElementById('salesTableBody');

// Store available products and selected sale items
let availableProducts = [];
let saleItems = [];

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

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load products.');
        }

        availableProducts = data.products;

        saleProduct.innerHTML = `
            <option value="">Select Product</option>
        `;

        availableProducts.forEach(product => {
            const option = document.createElement('option');

            option.value = product.product_id;
            option.textContent =
                `${product.product_name} (Available: ${product.quantity})`;

            saleProduct.appendChild(option);
        });

    } catch (error) {
        console.error('Product loading error:', error);
        saleFormMessage.textContent = error.message;
    }
}
// Add selected product to sale
document.getElementById('addSaleItemButton').addEventListener('click', () => {

    const productId = Number(saleProduct.value);
    const quantity = Number(saleQuantity.value);

    if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
        saleFormMessage.textContent = 'Please select a product and enter a valid quantity.';
        return;
    }

    const product = availableProducts.find(
        item => item.product_id == productId
    );

    if (!product) {
        saleFormMessage.textContent = 'Product not found.';
        return;
    }

    if (quantity > product.quantity) {
        saleFormMessage.textContent = 'Insufficient stock available.';
        return;
    }

    const existingItem = saleItems.find(
        item => item.product_id === productId
    );

    const newQuantity = existingItem
        ? existingItem.quantity + quantity
        : quantity;

    if (newQuantity > product.quantity) {
        saleFormMessage.textContent = 'The requested quantity exceeds available stock.';
        return;
    }

    if (existingItem) {
        existingItem.quantity = newQuantity;
    } else {
        saleItems.push({
            product_id: productId,
            product_name: product.product_name,
            quantity: quantity,
            unit_price: Number(product.selling_price)
        });
    }

    renderSaleItems();

    saleQuantity.value = '';
    saleProduct.value = '';
    saleFormMessage.textContent = '';
});

// Display products added to the sale
function renderSaleItems() {

    saleItemsTableBody.innerHTML = '';

    let total = 0;

    saleItems.forEach(item => {

        const subtotal = item.quantity * item.unit_price;

        total += subtotal;

        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${item.product_name}</td>
            <td>${item.quantity}</td>
            <td>GH₵ ${item.unit_price.toFixed(2)}</td>
            <td>GH₵ ${subtotal.toFixed(2)}</td>
            <td>
                <button type="button"
                    class="removeSaleItemButton"
                    data-id="${item.product_id}">
                    Remove
                </button>
            </td>
        `;

        saleItemsTableBody.appendChild(row);
    });

    saleTotal.textContent = `Total: GH₵ ${total.toFixed(2)}`;
}
// Remove a product from the sale
saleItemsTableBody.addEventListener('click', (event) => {

    const removeButton = event.target.closest('.removeSaleItemButton');

    if (!removeButton) {
        return;
    }

    const productId = Number(removeButton.dataset.id);

    saleItems = saleItems.filter(
        item => item.product_id !== productId
    );

    renderSaleItems();
});
// Open the Record Sale form
recordSaleButton.addEventListener('click', () => {
    recordSaleSection.style.display = 'block';
    saleFormMessage.textContent = '';
});

// Cancel the sale
cancelSaleButton.addEventListener('click', () => {
    recordSaleSection.style.display = 'none';

    recordSaleForm.reset();

    saleItems = [];

    renderSaleItems();

    saleFormMessage.textContent = '';
});
// Submit a new sale
recordSaleForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (saleItems.length === 0) {
        saleFormMessage.textContent = 'Please add at least one product to the sale.';
        return;
    }

    if (!paymentMethod.value) {
        saleFormMessage.textContent = 'Please select a payment method.';
        return;
    }

    const saleData = {
        items: saleItems.map(item => ({
            product_id: item.product_id,
            quantity: item.quantity
        })),
        payment_method: paymentMethod.value
    };

    try {
        const response = await fetch('https://ghtrack.onrender.com/api/sales', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(saleData)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to record sale.');
        }

        alert('Sale recorded successfully!');

        recordSaleForm.reset();
        saleItems = [];
        renderSaleItems();

        recordSaleSection.style.display = 'none';

        await loadProducts();
        await loadSalesHistory();

    } catch (error) {
        console.error('Sale recording error:', error);
        saleFormMessage.textContent = error.message;
    }
});

// Load sales history from the backend
async function loadSalesHistory() {
    try {
        const response = await fetch('https://ghtrack.onrender.com/api/sales', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load sales history.');
        }

        salesTableBody.innerHTML = '';

        if (data.sales.length === 0) {
            salesTableBody.innerHTML = `
                <tr>
                    <td colspan="5">No sales recorded yet.</td>
                </tr>
            `;
            return;
        }

        data.sales.forEach(sale => {
            const row = document.createElement('tr');

            const saleDate = new Date(sale.sale_date).toLocaleString();

            row.innerHTML = `
                <td>${sale.sale_id}</td>
                <td>${saleDate}</td>
                <td>GH₵ ${Number(sale.total_amount).toFixed(2)}</td>
                <td>${sale.payment_method}</td>
                <td>${sale.recorded_by}</td>
            `;

            salesTableBody.appendChild(row);
        });

    } catch (error) {
        console.error('Sales history error:', error);

        salesTableBody.innerHTML = `
            <tr>
                <td colspan="5">Unable to load sales history.</td>
            </tr>
        `;
    }
}
// Load page data when the Sales page opens
loadProducts();
loadSalesHistory();