// Protect the admin page before loading the dashboard.
if (typeof requireAdminAuth === 'function') {
    requireAdminAuth();
}

// Collect all important admin page elements in one place.
function getAdminElements() {
    return {
        ordersBody: document.querySelector('#orders-body'),
        productsBody: document.querySelector('#products-body'),
        productForm: document.querySelector('#product-form'),
        productMessage: document.querySelector('#product-message'),
        totalOrders: document.querySelector('#metric-orders'),
        pendingOrders: document.querySelector('#metric-pending'),
        deliveredOrders: document.querySelector('#metric-delivered'),
        totalRevenue: document.querySelector('#metric-revenue'),
        clearOrdersButton: document.querySelector('#clear-orders'),
        adminMessage: document.querySelector('#admin-message')
    };
}

// Return a safe status value for an order.
function getSafeOrderStatus(order) {
    if (order && order.status) {
        return order.status;
    }

    return 'Pending';
}

// Return customer data or an empty object if it is missing.
function getSafeCustomer(order) {
    if (order && order.customer) {
        return order.customer;
    }

    return {};
}

// Return delivery data or an empty object if it is missing.
function getSafeDelivery(order) {
    if (order && order.delivery) {
        return order.delivery;
    }

    return {};
}

// Return the order items list or an empty array if it is missing.
function getSafeItems(order) {
    if (order && Array.isArray(order.items)) {
        return order.items;
    }

    return [];
}

// Format the order date for display in the table.
function getOrderDateText(order) {
    if (!order || !order.createdAt) {
        return 'N/A';
    }

    return new Date(order.createdAt).toLocaleString();
}

// Convert the items list into readable text for the admin table.
function getItemsText(items) {
    if (items.length === 0) {
        return 'No items';
    }

    const itemTexts = [];

    for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        itemTexts.push(`${item.name} x ${item.qty}`);
    }

    return itemTexts.join(', ');
}

// Build a readable delivery address string.
function getAddressText(delivery) {
    const parts = [];

    if (delivery.address) {
        parts.push(delivery.address);
    }

    if (delivery.city) {
        parts.push(delivery.city);
    }

    if (parts.length === 0) {
        return 'N/A';
    }

    let addressText = parts.join(', ');

    if (delivery.pincode) {
        addressText += ` (${delivery.pincode})`;
    }

    return addressText;
}

// Update the summary cards at the top of the admin page.
function updateAdminMetrics(orders, elements) {
    let deliveredCount = 0;
    let totalRevenue = 0;

    for (let i = 0; i < orders.length; i += 1) {
        const order = orders[i];

        if (getSafeOrderStatus(order) === 'Delivered') {
            deliveredCount += 1;
        }

        totalRevenue += Number(order.grandTotal || 0);
    }

    const pendingCount = orders.length - deliveredCount;

    if (elements.totalOrders) {
        elements.totalOrders.textContent = String(orders.length);
    }

    if (elements.pendingOrders) {
        elements.pendingOrders.textContent = String(pendingCount);
    }

    if (elements.deliveredOrders) {
        elements.deliveredOrders.textContent = String(deliveredCount);
    }

    if (elements.totalRevenue) {
        elements.totalRevenue.textContent = formatMoney(totalRevenue);
    }
}

// Create the table row shown when there are no orders.
function createEmptyOrdersRow() {
    const row = document.createElement('tr');
    row.innerHTML = '<td colspan="9">No orders placed yet.</td>';
    return row;
}

// Create one table row for one order.
function createOrderRow(order) {
    const row = document.createElement('tr');
    const customer = getSafeCustomer(order);
    const delivery = getSafeDelivery(order);
    const items = getSafeItems(order);
    const status = getSafeOrderStatus(order);
    const orderId = order && order.id ? order.id : '';

    row.innerHTML = `
        <td>${orderId || 'N/A'}</td>
        <td>${getOrderDateText(order)}</td>
        <td>${customer.name || 'N/A'}<br><small>${customer.email || 'N/A'}</small></td>
        <td>${customer.phone || 'N/A'}</td>
        <td>${getAddressText(delivery)}</td>
        <td>${getItemsText(items)}</td>
        <td>${formatMoney(Number(order.grandTotal || 0))}</td>
        <td>${status}</td>
        <td><button class="btn btn-secondary mark-delivered" data-id="${orderId}" type="button">Mark Delivered</button></td>
    `;

    if (status === 'Delivered') {
        row.children[7].classList.add('status-delivered');
        row.children[8].innerHTML = 'Completed';
    }

    return row;
}

// Create one table row for one admin-added product.
function createProductRow(product) {
    const row = document.createElement('tr');
    const imageStatus = product.image ? 'Added' : 'Default';

    row.innerHTML = `
        <td>${product.name}</td>
        <td>${product.description}</td>
        <td>${formatMoney(Number(product.price || 0))}</td>
        <td>${imageStatus}</td>
    `;

    return row;
}

// Render the full admin order table and product table.
function renderAdmin() {
    const elements = getAdminElements();
    const orders = getOrders();

    if (elements.ordersBody) {
        updateAdminMetrics(orders, elements);
        elements.ordersBody.innerHTML = '';

        if (orders.length === 0) {
            elements.ordersBody.appendChild(createEmptyOrdersRow());
        } else {
            for (let i = 0; i < orders.length; i += 1) {
                elements.ordersBody.appendChild(createOrderRow(orders[i]));
            }
        }
    }

    if (elements.productsBody) {
        const products = getProducts();
        elements.productsBody.innerHTML = '';

        if (products.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="4">No products added yet.</td>';
            elements.productsBody.appendChild(row);
        } else {
            for (let i = 0; i < products.length; i += 1) {
                elements.productsBody.appendChild(createProductRow(products[i]));
            }
        }
    }
}

// Change one order status from pending to delivered.
function markOrderAsDelivered(orderId) {
    const orders = getOrders();

    for (let i = 0; i < orders.length; i += 1) {
        if (orders[i].id === orderId) {
            orders[i].status = 'Delivered';
            saveOrders(orders);
            return true;
        }
    }

    return false;
}

// Remove all saved orders from storage.
function clearAllOrders() {
    saveOrders([]);
    renderAdmin();
}

// Read and clean the product form values.
function getProductFormValues(productForm) {
    const formData = new FormData(productForm);

    return {
        name: String(formData.get('productName') || '').trim(),
        description: String(formData.get('productDescription') || '').trim(),
        price: Number(formData.get('productPrice') || 0),
        image: String(formData.get('productImage') || '').trim()
    };
}

// Save a new product from the admin dashboard.
function saveNewProduct(productValues) {
    const products = getProducts();

    products.unshift({
        id: createProductId(),
        name: productValues.name,
        description: productValues.description,
        price: productValues.price,
        image: productValues.image
    });

    saveProducts(products);
}

// Set up click events and form events for admin actions.
function setupAdminActions() {
    const elements = getAdminElements();

    if (elements.ordersBody) {
        elements.ordersBody.addEventListener('click', (event) => {
            const target = event.target;

            if (!(target instanceof HTMLElement)) {
                return;
            }

            if (!target.classList.contains('mark-delivered')) {
                return;
            }

            const orderId = target.dataset.id;

            if (!orderId) {
                return;
            }

            const updated = markOrderAsDelivered(orderId);

            if (!updated) {
                return;
            }

            renderAdmin();

            if (elements.adminMessage) {
                elements.adminMessage.textContent = `Order ${orderId} marked as delivered.`;
            }
        });
    }

    if (elements.clearOrdersButton) {
        elements.clearOrdersButton.addEventListener('click', () => {
            clearAllOrders();

            if (elements.adminMessage) {
                elements.adminMessage.textContent = 'All orders cleared.';
            }
        });
    }

    if (elements.productForm) {
        elements.productForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const productValues = getProductFormValues(elements.productForm);

            if (!productValues.name || !productValues.description || productValues.price <= 0) {
                if (elements.productMessage) {
                    elements.productMessage.textContent = 'Please enter valid product details.';
                }
                return;
            }

            saveNewProduct(productValues);
            elements.productForm.reset();
            renderAdmin();

            if (elements.productMessage) {
                elements.productMessage.textContent = `${productValues.name} added successfully.`;
            }
        });
    }
}

// Start the admin dashboard.
renderAdmin();
setupAdminActions();
