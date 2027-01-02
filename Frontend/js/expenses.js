// Get authentication token
const token = localStorage.getItem('ghtrackToken');

// Redirect to login if token is missing
if (!token) {
    window.location.href = 'index.html';
}

// Get Expenses page elements
const addExpenseButton = document.getElementById('addExpenseButton');
const addExpenseSection = document.getElementById('addExpenseSection');
const expenseForm = document.getElementById('expenseForm');
const cancelExpenseButton = document.getElementById('cancelExpenseButton');
const expenseFormMessage = document.getElementById('expenseFormMessage');
const expensesTableBody = document.getElementById('expensesTableBody');

// Open the Add Expense form
addExpenseButton.addEventListener('click', () => {
    addExpenseSection.style.display = 'block';
    expenseFormMessage.textContent = '';
});

// Cancel adding an expense
cancelExpenseButton.addEventListener('click', () => {
    addExpenseSection.style.display = 'none';
    expenseForm.reset();
    expenseFormMessage.textContent = '';
});
// Submit a new expense
expenseForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const expenseData = {
        expense_name: document.getElementById('expenseName').value.trim(),
        amount: Number(document.getElementById('expenseAmount').value),
        expense_date: document.getElementById('expenseDate').value || null,
        description: document.getElementById('expenseDescription').value.trim()
    };

    if (!expenseData.expense_name || !Number.isFinite(expenseData.amount) || expenseData.amount <= 0) {
        expenseFormMessage.textContent = 'Please enter a valid expense name and amount.';
        return;
    }

    try {
        const response = await fetch('https://ghtrack.onrender.com/api/expenses', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(expenseData)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to record expense.');
        }

        alert('Expense recorded successfully!');

        expenseForm.reset();
        addExpenseSection.style.display = 'none';
        expenseFormMessage.textContent = '';

await loadExpensesHistory();
    } catch (error) {
        console.error('Expense recording error:', error);
        expenseFormMessage.textContent = error.message;
    }
});
// Load expenses history from the backend
async function loadExpensesHistory() {
    try {
        const response = await fetch('https://ghtrack.onrender.com/api/expenses', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Unable to load expenses history.');
        }

        expensesTableBody.innerHTML = '';

        if (data.expenses.length === 0) {
            expensesTableBody.innerHTML = `
                <tr>
                    <td colspan="6">No expenses recorded yet.</td>
                </tr>
            `;
            return;
        }

        data.expenses.forEach(expense => {
            const row = document.createElement('tr');

            const expenseDate = new Date(
                `${String(expense.expense_date).slice(0, 10)}T00:00:00`
            ).toLocaleDateString();

            row.innerHTML = `
                <td>${expense.expense_id}</td>
                <td>${expense.expense_name}</td>
                <td>GH₵ ${Number(expense.amount).toFixed(2)}</td>
                <td>${expenseDate}</td>
                <td>${expense.description || '-'}</td>
                <td>${expense.recorded_by}</td>
            `;

            expensesTableBody.appendChild(row);
        });

    } catch (error) {
        console.error('Expenses history error:', error);

        expensesTableBody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load expenses history.</td>
            </tr>
        `;
    }
}

// Load expenses when the page opens
loadExpensesHistory();