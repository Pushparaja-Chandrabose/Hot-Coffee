// Main page elements used across navigation and form features.
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const links = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('header[id], section[id], footer[id]');
const orderForm = document.querySelector('#order-form');
const formMessage = document.querySelector('#form-message');

// Open and close the mobile navigation menu.
function setupMobileMenu() {
    if (!menuToggle || !navLinks) {
        return;
    }

    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });
}

// Close the mobile menu after a navigation link is clicked.
function closeMobileMenu() {
    if (navLinks) {
        navLinks.classList.remove('open');
    }
}

// Attach click handlers to navigation links.
function setupNavLinkClicks() {
    for (let i = 0; i < links.length; i += 1) {
        links[i].addEventListener('click', () => {
            closeMobileMenu();
        });
    }
}

// Find which section is currently visible on screen.
function getCurrentSectionId() {
    let currentSectionId = '';

    for (let i = 0; i < sections.length; i += 1) {
        const section = sections[i];
        const top = section.offsetTop - 120;
        const height = section.offsetHeight;

        if (window.scrollY >= top && window.scrollY < top + height) {
            currentSectionId = section.id;
        }
    }

    return currentSectionId;
}

// Highlight the navigation link for the current section.
function updateActiveNavLink() {
    const currentSectionId = getCurrentSectionId();

    for (let i = 0; i < links.length; i += 1) {
        const link = links[i];
        link.classList.remove('active');

        if (link.getAttribute('href') === `#${currentSectionId}`) {
            link.classList.add('active');
        }
    }
}

// Update the active navigation link while the user scrolls.
function setupScrollSpy() {
    window.addEventListener('scroll', () => {
        updateActiveNavLink();
    });
}

// Read and clean the quick order form values.
function getQuickOrderValues() {
    if (!orderForm) {
        return {
            name: '',
            drink: '',
            qty: ''
        };
    }

    const formData = new FormData(orderForm);

    return {
        name: String(formData.get('name') || '').trim(),
        drink: String(formData.get('drink') || '').trim(),
        qty: String(formData.get('qty') || '').trim()
    };
}

// Show a message below the quick order form.
function showOrderMessage(message) {
    if (formMessage) {
        formMessage.textContent = message;
    }
}

// Set up the quick order form on the home page.
function setupQuickOrderForm() {
    if (!orderForm || !formMessage) {
        return;
    }

    orderForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const orderValues = getQuickOrderValues();

        if (!orderValues.name || !orderValues.drink || !orderValues.qty) {
            showOrderMessage('Please complete all fields before placing your order.');
            return;
        }

        showOrderMessage(`Thanks ${orderValues.name}! Your order for ${orderValues.qty} ${orderValues.drink}(s) is confirmed.`);
        orderForm.reset();
    });
}

// Start all home page features.
setupMobileMenu();
setupNavLinkClicks();
setupScrollSpy();
setupQuickOrderForm();
