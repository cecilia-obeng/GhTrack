const registerForm = document.getElementById('registerForm');
const registerMessage = document.getElementById('registerMessage');

registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const business_name = document.getElementById('businessName').value.trim();
    const business_type = document.getElementById('businessType').value;
    const email = document.getElementById('businessEmail').value.trim();
    const phone = document.getElementById('businessPhone').value.trim();
    const address = document.getElementById('businessAddress').value.trim();
    const full_name = document.getElementById('fullName').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
        registerMessage.textContent = 'Passwords do not match.';
        return;
    }

    if (password.length < 8) {
        registerMessage.textContent = 'Password must contain at least 8 characters.';
        return;
    }

    try {
        const response = await fetch('https://ghtrack.onrender.com/api/businesses/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                business_name,
                business_type,
                email,
                phone,
                address,
                full_name,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Registration failed.');
        }

        registerMessage.textContent = data.message;

        registerForm.reset();

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);

    } catch (error) {
        registerMessage.textContent = error.message;
    }
});