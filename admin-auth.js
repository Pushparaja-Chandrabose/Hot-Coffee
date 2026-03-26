// Admin login uses localStorage to keep a simple authenticated state.
const ADMIN_AUTH_KEY = 'coffee-admin-auth';
const ADMIN_EMAIL = 'admin@hotcoffee.com';
const ADMIN_PASSWORD = 'admin123';

// Check whether the admin is currently logged in.
function isAdminAuthenticated() {
    const savedValue = localStorage.getItem(ADMIN_AUTH_KEY);
    return savedValue === 'true';
}

// Save the admin login state in localStorage.
function setAdminAuthenticated(value) {
    if (value) {
        localStorage.setItem(ADMIN_AUTH_KEY, 'true');
    } else {
        localStorage.setItem(ADMIN_AUTH_KEY, 'false');
    }
}

// Redirect non-logged-in users away from the admin dashboard.
function requireAdminAuth() {
    const authenticated = isAdminAuthenticated();

    if (!authenticated) {
        window.location.href = 'admin-login.html';
    }
}

// Read and clean the login form values.
function getAdminLoginValues(loginForm) {
    const formData = new FormData(loginForm);

    return {
        email: String(formData.get('adminEmail') || '').trim().toLowerCase(),
        password: String(formData.get('adminPassword') || '').trim()
    };
}

// Compare the entered login details with the demo admin account.
function isValidAdminLogin(loginValues) {
    if (loginValues.email !== ADMIN_EMAIL) {
        return false;
    }

    if (loginValues.password !== ADMIN_PASSWORD) {
        return false;
    }

    return true;
}

// Show a message below the admin login form.
function showAdminLoginMessage(messageElement, message) {
    if (messageElement) {
        messageElement.textContent = message;
    }
}

// Set up the admin login page behavior.
function setupAdminLogin() {
    const loginForm = document.querySelector('#admin-login-form');
    const message = document.querySelector('#admin-login-message');

    if (!loginForm) {
        return;
    }

    if (isAdminAuthenticated()) {
        window.location.href = 'admin.html';
        return;
    }

    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const loginValues = getAdminLoginValues(loginForm);
        const validLogin = isValidAdminLogin(loginValues);

        if (validLogin) {
            setAdminAuthenticated(true);
            window.location.href = 'admin.html';
            return;
        }

        showAdminLoginMessage(message, 'Invalid admin credentials.');
    });
}

// Set up the admin logout button behavior.
function setupAdminLogout() {
    const logoutButton = document.querySelector('#admin-logout');

    if (!logoutButton) {
        return;
    }

    logoutButton.addEventListener('click', () => {
        setAdminAuthenticated(false);
        window.location.href = 'admin-login.html';
    });
}

// Start admin authentication features.
setupAdminLogin();
setupAdminLogout();
