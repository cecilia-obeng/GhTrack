const API_URL = 'https://ghtrack.onrender.com/api';
const token = localStorage.getItem('ghtrackToken');

// Redirect users who are not logged in
if (!token) {
    window.location.href = 'index.html';
}

// Load existing account and business information
async function loadSettings() {
    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load settings.');
        }

        const user = data.user;

        // Business information
        document.getElementById('businessName').value =
            user.business_name || '';

        document.getElementById('businessType').value =
            user.business_type || '';

        document.getElementById('businessEmail').value =
            user.business_email || '';

        document.getElementById('businessPhone').value =
            user.business_phone || '';

        document.getElementById('businessAddress').value =
            user.business_address || '';

        // Account information
        document.getElementById('fullName').value =
            user.full_name || '';

        document.getElementById('accountEmail').value =
            user.email || '';
            // Set username for password manager autocomplete
document.getElementById('passwordUsername').value =
    user.email || '';

    } catch (error) {
        console.error('Settings loading error:', error.message);
        alert(error.message);
    }
}

// Update business profile
document.getElementById('businessProfileForm')
    .addEventListener('submit', async (event) => {

        event.preventDefault();

        const message = document.getElementById('businessMessage');

        const businessData = {
            business_name: document.getElementById('businessName').value,
            business_type: document.getElementById('businessType').value,
            email: document.getElementById('businessEmail').value,
            phone: document.getElementById('businessPhone').value,
            address: document.getElementById('businessAddress').value
        };

        try {
            const response = await fetch(`${API_URL}/businesses/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(businessData)
            });

            const data = await response.json();

            message.textContent = data.message;
            message.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                await loadSettings();
            }

        } catch (error) {
            message.textContent = 'Unable to update business profile.';
            message.style.color = 'red';
        }
    });

// Update account details
document.getElementById('accountProfileForm')
    .addEventListener('submit', async (event) => {

        event.preventDefault();

        const message = document.getElementById('accountMessage');

        const accountData = {
            full_name: document.getElementById('fullName').value,
            email: document.getElementById('accountEmail').value
        };

        try {
            const response = await fetch(`${API_URL}/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(accountData)
            });

            const data = await response.json();

            message.textContent = data.message;
            message.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                await loadSettings();
            }

        } catch (error) {
            message.textContent = 'Unable to update account details.';
            message.style.color = 'red';
        }
    });

// Change account password
document.getElementById('changePasswordForm')
    .addEventListener('submit', async (event) => {

        event.preventDefault();

        const message = document.getElementById('passwordMessage');

        const passwordData = {
            current_password: document.getElementById('currentPassword').value,
            new_password: document.getElementById('newPassword').value
        };

        try {
            const response = await fetch(`${API_URL}/auth/change-password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(passwordData)
            });

            const data = await response.json();

            message.textContent = data.message;
            message.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                document.getElementById('changePasswordForm').reset();
            }

        } catch (error) {
            message.textContent = 'Unable to change password.';
            message.style.color = 'red';
        }
    });

// Load settings when the page opens
loadSettings();