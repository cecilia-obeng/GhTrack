// Get the login form
const loginForm = document.getElementById('loginForm');

// Get the message area
const loginMessage = document.getElementById('loginMessage');

// Handle login form submission only on the login page
if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {


    // Prevent the page from refreshing
    event.preventDefault();

    // Get the user's input
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {

        // Send login details to the backend
        const response = await fetch('https://ghtrack.onrender.com/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        // Convert response to JSON
        const data = await response.json();

        // Check whether login was successful
        if (response.ok && data.success) {

            // Save authentication token
            localStorage.setItem('ghtrackToken', data.token);

            loginMessage.textContent = 'Login successful! Redirecting...';
loginMessage.style.color = 'green';

setTimeout(function () {
    window.location.href = 'dashboard.html';
}, 1000);

        } else {

            loginMessage.textContent = data.message || 'Login failed.';
            loginMessage.style.color = 'red';

        }

    } catch (error) {

        loginMessage.textContent = 'Unable to connect to the server.';
        loginMessage.style.color = 'red';

        console.error('Login error:', error);

    }

});
}
// Handle logout on every page that has a logout button
const logoutButton = document.getElementById('logoutButton');

if (logoutButton) {
    logoutButton.addEventListener('click', function () {
        localStorage.removeItem('ghtrackToken');
        window.location.href = 'index.html';
    });
}