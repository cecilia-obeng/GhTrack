const token = localStorage.getItem('ghtrackToken');

// Redirect users who are not logged in
if (!token) {
    window.location.href = 'index.html';
}

// Get the categories table body
const categoriesTableBody = document.getElementById('categoriesTableBody');
// Store the ID of the category being edited
let editingCategoryId = null;
// Store categories retrieved from the backend
let currentCategories = [];

// Load categories from the backend
async function loadCategories() {
    try {
        const response = await fetch('https://ghtrack.onrender.com/api/categories', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        currentCategories = data.categories;

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load categories.');
        }

        categoriesTableBody.innerHTML = '';

        if (data.categories.length === 0) {
            categoriesTableBody.innerHTML = `
                <tr>
                    <td colspan="2">No categories found.</td>
                </tr>
            `;
            return;
        }

        data.categories.forEach(category => {
            const row = document.createElement('tr');

          row.innerHTML = `
    <td>${category.category_name}</td>
    <td>
        <button class="editCategoryButton" data-id="${category.category_id}">
            Edit
        </button>

        <button class="deleteCategoryButton" data-id="${category.category_id}">
            Delete
        </button>
    </td>
`;  

            categoriesTableBody.appendChild(row);
        });

    } catch (error) {
        console.error('Category loading error:', error);
        categoriesTableBody.innerHTML = `
            <tr>
                <td colspan="2">Unable to load categories.</td>
            </tr>
        `;
    }
}

// Logout
document.getElementById('logoutButton').addEventListener('click', () => {
    localStorage.removeItem('ghtrackToken');
    window.location.href = 'index.html';
});

// Load categories when the page opens
loadCategories();

// Get category form elements
const addCategoryButton = document.getElementById('addCategoryButton');
const addCategorySection = document.getElementById('addCategorySection');
const addCategoryForm = document.getElementById('addCategoryForm');
const cancelCategoryButton = document.getElementById('cancelCategoryButton');

// Open the category form
addCategoryButton.addEventListener('click', () => {
    addCategorySection.style.display = 'block';
});

cancelCategoryButton.addEventListener('click', () => {
    addCategorySection.style.display = 'none';
    addCategoryForm.reset();

    editingCategoryId = null;

    addCategorySection.querySelector('h2').textContent = 'Add New Category';

    document.getElementById('categoryFormMessage').textContent = '';
});


    // Add or update a category
addCategoryForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const categoryName = document.getElementById('categoryName').value.trim();
    const categoryFormMessage = document.getElementById('categoryFormMessage');

    if (!categoryName) {
        categoryFormMessage.textContent = 'Please enter a category name.';
        return;
    }

    // Determine whether we are adding or editing
    const url = editingCategoryId
        ? `https://ghtrack.onrender.com/api/categories/${editingCategoryId}`
        : 'https://ghtrack.onrender.com/api/categories';

    const method = editingCategoryId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                category_name: categoryName
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to save category.');
        }

        alert(editingCategoryId
            ? 'Category updated successfully!'
            : 'Category added successfully!');

        editingCategoryId = null;

        addCategoryForm.reset();
        addCategorySection.style.display = 'none';
        addCategorySection.querySelector('h2').textContent = 'Add New Category';

        await loadCategories();

    } catch (error) {
        categoryFormMessage.textContent = error.message;
        categoryFormMessage.style.color = 'red';
    }
});
// Handle category editing and deletion
categoriesTableBody.addEventListener('click', async (event) => {

    // Handle category editing
    if (event.target.classList.contains('editCategoryButton')) {

        const categoryId = event.target.dataset.id;

        const category = currentCategories.find(
            item => item.category_id == categoryId
        );

        if (!category) {
            alert('Category not found.');
            return;
        }

        editingCategoryId = category.category_id;

        document.getElementById('categoryName').value = category.category_name;

        addCategorySection.style.display = 'block';

        addCategorySection.querySelector('h2').textContent = 'Edit Category';

        return;
    }

    // Handle category deletion
    if (event.target.classList.contains('deleteCategoryButton')) {

        const categoryId = event.target.dataset.id;

        const confirmDelete = confirm(
            'Are you sure you want to delete this category?'
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const response = await fetch(
                `https://ghtrack.onrender.com/api/categories/${categoryId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to delete category.');
            }

            alert('Category deleted successfully!');

            await loadCategories();

        } catch (error) {
            alert(error.message);
        }
    }

});