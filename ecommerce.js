// Storage keys used across the cart, orders, and products features.
const CART_KEY = 'coffee-cart';
const ORDER_KEY = 'coffee-orders';
const PRODUCT_KEY = 'coffee-products';
const RUPEE_SYMBOL = '\u20B9';
const DEFAULT_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80';

// Read an array from localStorage safely.
function readStorageArray(key) {
    try {
        const savedValue = localStorage.getItem(key);

        if (!savedValue) {
            return [];
        }

        const parsedValue = JSON.parse(savedValue);

        if (Array.isArray(parsedValue)) {
            return parsedValue;
        }

        return [];
    } catch {
        return [];
    }
}

// Return the saved shopping cart.
function getCart() {
    return readStorageArray(CART_KEY);
}

// Save the shopping cart.
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Return the saved orders list.
function getOrders() {
    return readStorageArray(ORDER_KEY);
}

// Save the orders list.
function saveOrders(orders) {
    localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
}

// Return the saved products list.
function getProducts() {
    return readStorageArray(PRODUCT_KEY);
}

// Save the products list.
function saveProducts(products) {
    localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
}

// Convert a number into a rupee price string.
function formatMoney(value) {
    return `${RUPEE_SYMBOL}${value.toFixed(2)}`;
}

// Create a simple unique order id using the current time.
function createOrderId() {
    return `ORD-${Date.now()}`;
}

// Create a simple unique product id using the current time.
function createProductId() {
    return `PRD-${Date.now()}`;
}

// Calculate subtotal, tax, and grand total for the cart.
function calculateCartTotals(cart) {
    let subtotal = 0;

    for (let i = 0; i < cart.length; i += 1) {
        subtotal += cart[i].price * cart[i].qty;
    }

    const tax = subtotal * 0.08;
    const grandTotal = subtotal + tax;

    return {
        subtotal,
        tax,
        grandTotal
    };
}

// Show cart items in a simple list on product and checkout pages.
function renderSimpleList(listEl, cart) {
    if (!listEl) {
        return;
    }

    listEl.innerHTML = '';

    if (cart.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Your cart is empty.';
        listEl.appendChild(li);
        return;
    }

    for (let i = 0; i < cart.length; i += 1) {
        const item = cart[i];
        const li = document.createElement('li');
        const lineTotal = item.price * item.qty;

        li.textContent = `${item.name} x ${item.qty} - ${formatMoney(lineTotal)}`;
        listEl.appendChild(li);
    }
}

// Refresh the mini cart shown on the products page.
function updateProductCartView() {
    const cart = getCart();
    const itemsEl = document.querySelector('#cart-items');
    const totalEl = document.querySelector('#cart-total');
    const totals = calculateCartTotals(cart);

    renderSimpleList(itemsEl, cart);

    if (totalEl) {
        totalEl.textContent = formatMoney(totals.subtotal);
    }
}

// Refresh the order summary shown on the checkout page.
function updateCheckoutView() {
    const cart = getCart();
    const itemsEl = document.querySelector('#checkout-items');
    const subtotalEl = document.querySelector('#subtotal');
    const taxEl = document.querySelector('#tax');
    const grandEl = document.querySelector('#grand-total');
    const totals = calculateCartTotals(cart);

    renderSimpleList(itemsEl, cart);

    if (subtotalEl) {
        subtotalEl.textContent = formatMoney(totals.subtotal);
    }

    if (taxEl) {
        taxEl.textContent = formatMoney(totals.tax);
    }

    if (grandEl) {
        grandEl.textContent = formatMoney(totals.grandTotal);
    }
}

// Add a product to the cart or increase its quantity.
function addItemToCart(product) {
    const cart = getCart();
    let itemFound = false;

    for (let i = 0; i < cart.length; i += 1) {
        if (cart[i].id === product.id) {
            cart[i].qty += product.qty;
            itemFound = true;
            break;
        }
    }

    if (!itemFound) {
        cart.push(product);
    }

    saveCart(cart);
}

// Create the card layout for a product added by the admin.
function createAdminProductCard(product) {
    const article = document.createElement('article');
    const imageUrl = product.image || DEFAULT_PRODUCT_IMAGE;
    const quantityInputId = `qty-${product.id}`;

    article.className = 'product-card';
    article.innerHTML = `
        <img class="product-image" src="${imageUrl}" alt="${product.name}">
        <h2>${product.name}</h2>
        <p>${product.description}</p>
        <p class="price">${formatMoney(Number(product.price || 0))}</p>
        <div class="actions">
            <input type="number" min="1" value="1" class="qty-input" id="${quantityInputId}">
            <button class="btn add-cart" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}" data-qty="#${quantityInputId}">Add to Cart</button>
        </div>
    `;

    return article;
}

// Render products created from the admin page on the products screen.
function renderAdminProducts() {
    const adminProductsSection = document.querySelector('#admin-products-section');
    const adminProductsContainer = document.querySelector('#admin-products');

    if (!adminProductsSection || !adminProductsContainer) {
        return;
    }

    const products = getProducts();
    adminProductsContainer.innerHTML = '';

    if (products.length === 0) {
        adminProductsSection.classList.add('hidden');
        return;
    }

    adminProductsSection.classList.remove('hidden');

    for (let i = 0; i < products.length; i += 1) {
        adminProductsContainer.appendChild(createAdminProductCard(products[i]));
    }
}

// Set up add-to-cart and clear-cart actions on the products page.
function setupProductPage() {
    renderAdminProducts();

    const addButtons = document.querySelectorAll('.add-cart');
    const cartMessage = document.querySelector('#cart-message');
    const clearBtn = document.querySelector('#clear-cart');

    if (addButtons.length === 0) {
        return;
    }

    for (let i = 0; i < addButtons.length; i += 1) {
        const button = addButtons[i];

        button.addEventListener('click', () => {
            const id = button.dataset.id;
            const name = button.dataset.name;
            const price = Number(button.dataset.price);
            const qtySelector = button.dataset.qty;
            const qtyInput = document.querySelector(qtySelector);
            let qtyValue = 1;

            if (qtyInput) {
                qtyValue = Number(qtyInput.value);
            }

            if (qtyValue < 1) {
                qtyValue = 1;
            }

            addItemToCart({
                id,
                name,
                price,
                qty: qtyValue
            });

            updateProductCartView();

            if (cartMessage) {
                cartMessage.textContent = `${qtyValue} ${name}(s) added to cart.`;
            }
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            saveCart([]);
            updateProductCartView();

            if (cartMessage) {
                cartMessage.textContent = 'Cart cleared.';
            }
        });
    }

    updateProductCartView();
}

// Show only the payment fields needed for the chosen payment method.
function togglePaymentFields() {
    const method = document.querySelector('#payment-method');
    const cardFields = document.querySelector('#card-fields');
    const upiFields = document.querySelector('#upi-fields');

    if (!method || !cardFields || !upiFields) {
        return;
    }

    if (method.value === 'card') {
        cardFields.classList.remove('hidden');
    } else {
        cardFields.classList.add('hidden');
    }

    if (method.value === 'upi') {
        upiFields.classList.remove('hidden');
    } else {
        upiFields.classList.add('hidden');
    }
}

// Read and clean all checkout form values.
function getCheckoutFormValues(paymentForm) {
    const formData = new FormData(paymentForm);

    return {
        name: String(formData.get('customerName') || '').trim(),
        email: String(formData.get('customerEmail') || '').trim(),
        phone: String(formData.get('customerPhone') || '').trim(),
        address: String(formData.get('deliveryAddress') || '').trim(),
        city: String(formData.get('deliveryCity') || '').trim(),
        pincode: String(formData.get('deliveryPincode') || '').trim(),
        paymentMethod: String(formData.get('paymentMethod') || ''),
        cardNumber: String(formData.get('cardNumber') || '').replace(/\s+/g, ''),
        cardExpiry: String(formData.get('cardExpiry') || ''),
        cardCvv: String(formData.get('cardCvv') || ''),
        upiId: String(formData.get('upiId') || '').trim()
    };
}

// Make sure all required customer and address fields are filled in.
function validateBasicCheckoutFields(values) {
    if (!values.name || !values.email || !values.phone || !values.address || !values.city || !values.pincode) {
        return 'Please complete all customer and delivery fields.';
    }

    return '';
}

// Validate card or UPI details depending on the selected payment method.
function validatePaymentDetails(values) {
    if (values.paymentMethod === 'card') {
        const cardNumberValid = /^\d{13,19}$/.test(values.cardNumber);
        const expiryValid = /^(0[1-9]|1[0-2])\/[0-9]{2}$/.test(values.cardExpiry);
        const cvvValid = /^\d{3,4}$/.test(values.cardCvv);

        if (!cardNumberValid || !expiryValid || !cvvValid) {
            return 'Please enter valid card details.';
        }
    }

    if (values.paymentMethod === 'upi') {
        const upiValid = /^[\w.\-]{2,}@[\w]{2,}$/.test(values.upiId);

        if (!upiValid) {
            return 'Please enter a valid UPI ID.';
        }
    }

    return '';
}

// Build the final order object from cart and checkout form data.
function createOrderFromCart(cart, values) {
    const totals = calculateCartTotals(cart);
    const items = [];

    for (let i = 0; i < cart.length; i += 1) {
        items.push({
            id: cart[i].id,
            name: cart[i].name,
            price: cart[i].price,
            qty: cart[i].qty
        });
    }

    return {
        id: createOrderId(),
        createdAt: new Date().toISOString(),
        customer: {
            name: values.name,
            email: values.email,
            phone: values.phone
        },
        delivery: {
            address: values.address,
            city: values.city,
            pincode: values.pincode
        },
        items,
        subtotal: totals.subtotal,
        tax: totals.tax,
        grandTotal: totals.grandTotal,
        paymentMethod: values.paymentMethod,
        status: 'Pending'
    };
}

// Save a newly placed order at the beginning of the orders list.
function saveNewOrder(order) {
    const orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);
}

// Show a message in the checkout area.
function showPaymentMessage(messageElement, message) {
    if (messageElement) {
        messageElement.textContent = message;
    }
}

// Set up the full checkout and payment flow.
function setupCheckoutPage() {
    const paymentForm = document.querySelector('#payment-form');
    const paymentMessage = document.querySelector('#payment-message');
    const method = document.querySelector('#payment-method');

    if (!paymentForm) {
        return;
    }

    updateCheckoutView();
    togglePaymentFields();

    if (method) {
        method.addEventListener('change', togglePaymentFields);
    }

    paymentForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const cart = getCart();

        if (cart.length === 0) {
            showPaymentMessage(paymentMessage, 'Your cart is empty. Add products first.');
            return;
        }

        const values = getCheckoutFormValues(paymentForm);
        const basicValidationMessage = validateBasicCheckoutFields(values);

        if (basicValidationMessage) {
            showPaymentMessage(paymentMessage, basicValidationMessage);
            return;
        }

        const paymentValidationMessage = validatePaymentDetails(values);

        if (paymentValidationMessage) {
            showPaymentMessage(paymentMessage, paymentValidationMessage);
            return;
        }

        const order = createOrderFromCart(cart, values);
        saveNewOrder(order);

        saveCart([]);
        updateCheckoutView();
        paymentForm.reset();
        togglePaymentFields();

        showPaymentMessage(paymentMessage, `Payment successful. Thanks for your order, ${values.name}!`);
    });
}

// Start all ecommerce page features.
setupProductPage();
setupCheckoutPage();
