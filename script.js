// ==================== APPLICATION STATE ====================
const state = {
    selectedFilter: 'All',
    activeVendorStallId: 1,
    nextOrderNum: 1046,
    stalls: [
        {
            id: 1,
            name: 'Campus Bite',
            owner: 'Pedro Reyes',
            category: 'Rice Meals & Snacks',
            status: 'Approved',
            baseSales: 4070.00,
            baseOrdersCount: 21,
            items: [
                { id: 101, name: 'Chicken Sisig w/ Rice', category: 'Rice Meals', price: 65.00, available: true },
                { id: 102, name: 'Burger Steak w/ Rice', category: 'Rice Meals', price: 60.00, available: true }
            ]
        },
        {
            id: 2,
            name: 'Brewha',
            owner: 'Ana Lim',
            category: 'Milk Tea & Iced Coffee',
            status: 'Approved',
            baseSales: 5120.00,
            baseOrdersCount: 34,
            items: [
                { id: 201, name: 'Okinawa Milk Tea (Large)', category: 'Milk Tea', price: 55.00, available: true },
                { id: 202, name: 'Iced Spanish Latte', category: 'Coffee', price: 65.00, available: true }
            ]
        },
        {
            id: 3,
            name: 'Potato Corner',
            owner: 'Carlo Mendoza',
            category: 'Flavored Fries',
            status: 'Approved',
            baseSales: 3280.00,
            baseOrdersCount: 28,
            items: [
                { id: 301, name: 'Jumbo Fries (Cheese/BBQ)', category: 'Snacks', price: 75.00, available: true },
                { id: 302, name: 'Mega Fries (Sour Cream)', category: 'Snacks', price: 95.00, available: true }
            ]
        },
        {
            id: 4,
            name: 'Talisay Fresh Buko',
            owner: 'Mark Gomez',
            category: 'Fresh Refreshments',
            status: 'Pending Approval',
            baseSales: 0.00,
            baseOrdersCount: 0,
            items: [
                { id: 401, name: 'Chilled Buko Juice (16oz)', category: 'Drinks', price: 35.00, available: true }
            ]
        }
    ],
    cart: [
        { itemId: 101, stallId: 1, stallName: 'Campus Bite', name: 'Chicken Sisig w/ Rice', price: 65.00, qty: 1 },
        { itemId: 201, stallId: 2, stallName: 'Brewha', name: 'Okinawa Milk Tea (Large)', price: 55.00, qty: 1 }
    ],
    orders: [
        {
            id: '#QK-1045',
            customer: 'Juan Dela Cruz',
            stallId: 1,
            stallName: 'Campus Bite',
            itemsText: '2x Chicken Sisig w/ Rice',
            option: 'Pickup',
            total: 130.00,
            status: 'Pending'
        },
        {
            id: '#QK-1042',
            customer: 'Dhanice Erasmo',
            stallId: 1,
            stallName: 'Campus Bite',
            itemsText: '1x Chicken Sisig w/ Rice',
            option: 'Pickup',
            total: 65.00,
            status: 'Preparing'
        },
        {
            id: '#QK-1039',
            customer: 'Maria Santos',
            stallId: 1,
            stallName: 'Campus Bite',
            itemsText: '1x Burger Steak w/ Rice',
            option: 'Room Delivery (Room 204)',
            total: 70.00,
            status: 'Ready'
        }
    ],
    logs: [
        'System initialized for CHMSU Talisay Main Campus.',
        'Talisay Fresh Buko submitted a stall registration request.',
        'Order #QK-1042 placed by Dhanice Erasmo at Campus Bite.'
    ]
};

// ==================== NAVIGATION & UTILITIES ====================
function switchRole(roleId, btn) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.demo-tabs button').forEach(b => b.classList.remove('active'));

    document.getElementById(roleId).classList.add('active');
    btn.classList.add('active');

    const greeting = document.getElementById('user-greeting');
    if (roleId === 'customer') greeting.innerHTML = 'Logged in as: <strong>Student (Dhanice)</strong>';
    if (roleId === 'vendor') {
        const stall = state.stalls.find(s => s.id === state.activeVendorStallId);
        greeting.innerHTML = `Logged in as: <strong>Vendor (${stall ? stall.name : 'Campus Bite'})</strong>`;
    }
    if (roleId === 'admin') greeting.innerHTML = 'Logged in as: <strong>CHMSU Administrator</strong>';

    renderAll();
}

function formatPeso(amount) {
    return '₱' + amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
}

function logActivity(text) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    state.logs.unshift(`[${time}] ${text}`);
    renderAdminPanel();
}

function openModal(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

// ==================== CUSTOMER VIEW FUNCTIONS ====================
function renderStallFilters() {
    const approvedStalls = state.stalls.filter(s => s.status === 'Approved');
    const filters = ['All', ...approvedStalls.map(s => s.name)];
    const container = document.getElementById('stall-filters');

    container.innerHTML = filters.map(f => `
        <button class="pill ${state.selectedFilter === f ? 'active' : ''}" onclick="setFilter('${f.replace(/'/g, "\\'")}')">
            ${f}
        </button>
    `).join('');
}

function setFilter(filterName) {
    state.selectedFilter = filterName;
    renderStallFilters();
    renderCustomerMenu();
}

function renderCustomerMenu() {
    const query = document.getElementById('search-input').value.trim().toLowerCase();
    const grid = document.getElementById('stalls-grid');
    const approvedStalls = state.stalls.filter(s => s.status === 'Approved');

    const filteredStalls = approvedStalls.filter(stall => {
        if (state.selectedFilter !== 'All' && stall.name !== state.selectedFilter) return false;
        if (!query) return true;
        const stallMatch = stall.name.toLowerCase().includes(query) || stall.category.toLowerCase().includes(query);
        const itemMatch = stall.items.some(i => i.name.toLowerCase().includes(query));
        return stallMatch || itemMatch;
    });

    if (filteredStalls.length === 0) {
        grid.innerHTML = `<div class="card"><p class="text-muted">No matching campus stalls or food items found.</p></div>`;
        return;
    }

    grid.innerHTML = filteredStalls.map(stall => {
        const matchingItems = stall.items.filter(item =>
            !query ||
            stall.name.toLowerCase().includes(query) ||
            item.name.toLowerCase().includes(query)
        );

        const itemsHtml = matchingItems.map(item => `
            <div class="menu-item-box">
                <div class="item-row">
                    <span>${item.name}</span>
                    <strong>${formatPeso(item.price)}</strong>
                </div>
                <button
                    class="btn ${item.available ? 'btn-primary' : 'btn-muted'} full-width"
                    ${item.available ? '' : 'disabled'}
                    onclick="addToCart(${stall.id}, ${item.id})">
                    ${item.available ? '+ Add to Cart' : 'Sold Out'}
                </button>
            </div>
        `).join('');

        return `
            <div class="card">
                <h3>${stall.name}</h3>
                <p class="subtitle">${stall.category} • <span class="text-success">Open</span></p>
                ${itemsHtml}
            </div>
        `;
    }).join('');
}

function addToCart(stallId, itemId) {
    const stall = state.stalls.find(s => s.id === stallId);
    const item = stall.items.find(i => i.id === itemId);
    if (!item || !item.available) return;

    const existing = state.cart.find(c => c.itemId === itemId);
    if (existing) {
        existing.qty += 1;
    } else {
        state.cart.push({
            itemId: item.id,
            stallId: stall.id,
            stallName: stall.name,
            name: item.name,
            price: item.price,
            qty: 1
        });
    }

    renderCart();
    showToast(`Added ${item.name} to your cart!`);
}

function updateCartQty(itemId, delta) {
    const index = state.cart.findIndex(c => c.itemId === itemId);
    if (index === -1) return;

    state.cart[index].qty += delta;
    if (state.cart[index].qty <= 0) {
        state.cart.splice(index, 1);
    }
    renderCart();
}

function clearCart() {
    state.cart = [];
    renderCart();
}

function toggleRoomInput() {
    const option = document.getElementById('delivery-option').value;
    const roomGroup = document.getElementById('room-input-group');
    if (option === 'delivery') {
        roomGroup.classList.remove('hidden');
    } else {
        roomGroup.classList.add('hidden');
    }
}

function renderCart() {
    const container = document.getElementById('cart-items-container');
    const placeBtn = document.getElementById('place-order-btn');

    if (state.cart.length === 0) {
        container.innerHTML = `<p class="text-sm text-muted">Your cart is empty. Add food or drinks from the stalls!</p>`;
        placeBtn.disabled = true;
    } else {
        placeBtn.disabled = false;
        container.innerHTML = state.cart.map(item => `
            <div class="item-row">
                <div>
                    <div><strong>${item.qty}x</strong> ${item.name}</div>
                    <div class="text-sm text-muted">${item.stallName}</div>
                </div>
                <div class="flex-align gap-8">
                    <button class="qty-btn" onclick="updateCartQty(${item.itemId}, -1)">-</button>
                    <button class="qty-btn" onclick="updateCartQty(${item.itemId}, 1)">+</button>
                    <strong>${formatPeso(item.price * item.qty)}</strong>
                </div>
            </div>
        `).join('');
    }

    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const isDelivery = document.getElementById('delivery-option').value === 'delivery';
    const deliveryFee = (state.cart.length > 0 && isDelivery) ? 10.00 : 0.00;
    const total = subtotal + deliveryFee;

    document.getElementById('cart-subtotal').textContent = formatPeso(subtotal);
    document.getElementById('cart-delivery-fee').textContent = formatPeso(deliveryFee);
    document.getElementById('cart-total').textContent = formatPeso(total);
}

function placeOrder() {
    if (state.cart.length === 0) return;

    const optionSelect = document.getElementById('delivery-option').value;
    const roomInput = document.getElementById('room-location').value.trim();

    if (optionSelect === 'delivery' && !roomInput) {
        showToast('Please enter your Building / Room Number for delivery.');
        document.getElementById('room-location').focus();
        return;
    }

    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const deliveryFee = optionSelect === 'delivery' ? 10.00 : 0.00;
    const total = subtotal + deliveryFee;
    const primaryStall = state.stalls.find(s => s.id === state.cart[0].stallId);
    const itemsSummary = state.cart.map(c => `${c.qty}x ${c.name}`).join(', ');
    const orderId = `#QK-${state.nextOrderNum++}`;

    const newOrder = {
        id: orderId,
        customer: 'Dhanice Erasmo',
        stallId: primaryStall.id,
        stallName: primaryStall.name,
        itemsText: itemsSummary,
        option: optionSelect === 'delivery' ? `Room Delivery (${roomInput})` : 'Campus Pickup',
        total: total,
        status: 'Pending'
    };

    state.orders.unshift(newOrder);
    state.cart = [];
    document.getElementById('room-location').value = '';

    renderCart();
    renderCustomerTracking();
    renderVendorDashboard();
    renderAdminPanel();

    showToast(`Order ${orderId} placed! Sent to ${primaryStall.name}.`);
    logActivity(`New order ${orderId} (${formatPeso(total)}) placed by Dhanice Erasmo.`);
}

function renderCustomerTracking() {
    const container = document.getElementById('customer-tracking-list');
    const myOrders = state.orders.filter(o => o.customer.includes('Dhanice'));

    if (myOrders.length === 0) {
        container.innerHTML = `<p class="text-sm text-muted">No active orders yet.</p>`;
        return;
    }

    const steps = ['Pending', 'Preparing', 'Ready', 'Completed'];

    container.innerHTML = myOrders.map(order => {
        const currentIdx = steps.indexOf(order.status);
        let badgeClass = 'bg-pending';
        let helperText = 'Waiting for vendor to accept your order.';

        if (order.status === 'Preparing') {
            badgeClass = 'bg-preparing';
            helperText = 'Vendor is preparing your food. Estimated 5–10 mins.';
        } else if (order.status === 'Ready') {
            badgeClass = 'bg-ready';
            helperText = order.option.includes('Delivery')
                ? 'Order is out for room delivery! Prepare cash payment.'
                : 'Order is ready at the counter! Pay cash upon pickup.';
        } else if (order.status === 'Completed') {
            badgeClass = 'bg-completed';
            helperText = 'Order completed and paid. Enjoy your meal!';
        } else if (order.status === 'Rejected') {
            badgeClass = 'bg-danger';
            helperText = 'Order was declined by the vendor.';
        }

        const stepperHtml = order.status === 'Rejected' ? '' : `
            <div class="stepper">
                ${steps.map((step, idx) => {
                    let cls = 'step';
                    if (idx < currentIdx) cls += ' done';
                    if (idx === currentIdx) cls += ' current';
                    return `<div class="${cls}">${idx + 1}. ${step}</div>`;
                }).join('')}
            </div>
        `;

        return `
            <div class="tracking-card">
                <div class="flex-between flex-wrap gap-8">
                    <strong>${order.id} • ${order.stallName} (${order.option})</strong>
                    <span class="badge ${badgeClass}">Status: ${order.status}</span>
                </div>
                <p class="text-sm mt-4">${order.itemsText} — <strong>${formatPeso(order.total)}</strong></p>
                <p class="text-sm text-muted mt-4">${helperText}</p>
                ${stepperHtml}
            </div>
        `;
    }).join('');
}

// ==================== VENDOR DASHBOARD FUNCTIONS ====================
function populateVendorSelector() {
    const select = document.getElementById('vendor-stall-select');
    select.innerHTML = state.stalls.map(s => `
        <option value="${s.id}" ${s.id === state.activeVendorStallId ? 'selected' : ''}>
            ${s.name} (${s.status})
        </option>
    `).join('');
}

function switchVendorStall() {
    state.activeVendorStallId = parseInt(document.getElementById('vendor-stall-select').value, 10);
    const stall = state.stalls.find(s => s.id === state.activeVendorStallId);
    document.getElementById('user-greeting').innerHTML = `Logged in as: <strong>Vendor (${stall.name})</strong>`;
    renderVendorDashboard();
}

function renderVendorDashboard() {
    populateVendorSelector();
    const stall = state.stalls.find(s => s.id === state.activeVendorStallId);
    if (!stall) return;

    const stallOrders = state.orders.filter(o => o.stallId === stall.id);
    const pendingCount = stallOrders.filter(o => o.status === 'Pending').length;
    const completedOrdersSales = stallOrders
        .filter(o => o.status === 'Completed')
        .reduce((sum, o) => sum + o.total, 0);

    document.getElementById('vendor-kpi-orders').textContent = stall.baseOrdersCount + stallOrders.length;
    document.getElementById('vendor-kpi-pending').textContent = pendingCount;
    document.getElementById('vendor-kpi-sales').textContent = formatPeso(stall.baseSales + completedOrdersSales);

    // Render Incoming Order Queue
    const tbody = document.getElementById('vendor-orders-tbody');
    if (stallOrders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-muted">No live orders in queue for ${stall.name}.</td></tr>`;
    } else {
        tbody.innerHTML = stallOrders.map(order => {
            let badgeClass = 'bg-pending';
            let actionButtons = '';

            if (order.status === 'Pending') {
                badgeClass = 'bg-pending';
                actionButtons = `
                    <button class="btn btn-success btn-sm" onclick="updateOrderStatus('${order.id}', 'Preparing')">Accept</button>
                    <button class="btn btn-danger btn-sm" onclick="updateOrderStatus('${order.id}', 'Rejected')">Reject</button>
                `;
            } else if (order.status === 'Preparing') {
                badgeClass = 'bg-preparing';
                actionButtons = `
                    <button class="btn btn-primary btn-sm" onclick="updateOrderStatus('${order.id}', 'Ready')">Mark Ready</button>
                `;
            } else if (order.status === 'Ready') {
                badgeClass = 'bg-ready';
                actionButtons = `
                    <button class="btn btn-success btn-sm" onclick="updateOrderStatus('${order.id}', 'Completed')">Confirm Payment & Hand Over</button>
                `;
            } else if (order.status === 'Completed') {
                badgeClass = 'bg-completed';
                actionButtons = `<span class="text-sm text-muted">Paid & Recorded</span>`;
            } else {
                badgeClass = 'bg-danger';
                actionButtons = `<span class="text-sm text-muted">Declined</span>`;
            }

            return `
                <tr>
                    <td><strong>${order.id}</strong></td>
                    <td>${order.customer}</td>
                    <td>${order.itemsText}</td>
                    <td>${order.option}</td>
                    <td><strong>${formatPeso(order.total)}</strong></td>
                    <td><span class="badge ${badgeClass}">${order.status}</span></td>
                    <td>${actionButtons}</td>
                </tr>
            `;
        }).join('');
    }

    // Render Stall Menu Management
    const menuTbody = document.getElementById('vendor-menu-tbody');
    menuTbody.innerHTML = stall.items.map(item => `
        <tr>
            <td><strong>${item.name}</strong></td>
            <td>${item.category}</td>
            <td>${formatPeso(item.price)}</td>
            <td>
                <span class="badge ${item.available ? 'bg-ready' : 'bg-danger'}">
                    ${item.available ? 'In Stock' : 'Sold Out'}
                </span>
            </td>
            <td>
                <button class="btn btn-muted btn-sm" onclick="toggleItemAvailability(${stall.id}, ${item.id})">
                    ${item.available ? 'Mark Sold Out' : 'Mark Available'}
                </button>
            </td>
        </tr>
    `).join('');
}

function updateOrderStatus(orderId, newStatus) {
    const order = state.orders.find(o => o.id === orderId);
    if (!order) return;

    order.status = newStatus;
    renderVendorDashboard();
    renderCustomerTracking();
    renderAdminPanel();

    showToast(`Order ${orderId} updated to: ${newStatus}`);
    logActivity(`Order ${orderId} (${order.stallName}) marked as ${newStatus}.`);
}

function toggleItemAvailability(stallId, itemId) {
    const stall = state.stalls.find(s => s.id === stallId);
    const item = stall.items.find(i => i.id === itemId);
    if (!item) return;

    item.available = !item.available;
    renderVendorDashboard();
    renderCustomerMenu();
    showToast(`${item.name} is now ${item.available ? 'Available' : 'Sold Out'}.`);
}

function handleAddMenuItem(event) {
    event.preventDefault();
    const name = document.getElementById('new-item-name').value.trim();
    const category = document.getElementById('new-item-category').value.trim();
    const price = parseFloat(document.getElementById('new-item-price').value);

    const stall = state.stalls.find(s => s.id === state.activeVendorStallId);
    stall.items.push({
        id: Date.now(),
        name,
        category,
        price,
        available: true
    });

    event.target.reset();
    closeModal('add-item-modal');
    renderVendorDashboard();
    renderCustomerMenu();
    showToast(`Added "${name}" to ${stall.name} menu!`);
    logActivity(`${stall.name} added new menu item: ${name} (${formatPeso(price)}).`);
}

// ==================== ADMIN PANEL FUNCTIONS ====================
function renderAdminPanel() {
    const activeStalls = state.stalls.filter(s => s.status === 'Approved');
    let totalCampusSales = 0;

    const tbody = document.getElementById('admin-stalls-tbody');
    tbody.innerHTML = state.stalls.map(stall => {
        const completedSales = state.orders
            .filter(o => o.stallId === stall.id && o.status === 'Completed')
            .reduce((sum, o) => sum + o.total, 0);
        const stallSales = stall.baseSales + completedSales;
        totalCampusSales += stallSales;

        let badgeClass = 'bg-ready';
        let actionBtn = '';

        if (stall.status === 'Approved') {
            badgeClass = 'bg-ready';
            actionBtn = `<button class="btn btn-danger btn-sm" onclick="changeStallStatus(${stall.id}, 'Suspended')">Block</button>`;
        } else if (stall.status === 'Pending Approval') {
            badgeClass = 'bg-pending';
            actionBtn = `<button class="btn btn-success btn-sm" onclick="changeStallStatus(${stall.id}, 'Approved')">Approve Stall</button>`;
        } else {
            badgeClass = 'bg-danger';
            actionBtn = `<button class="btn btn-primary btn-sm" onclick="changeStallStatus(${stall.id}, 'Approved')">Unblock</button>`;
        }

        return `
            <tr>
                <td><strong>${stall.name}</strong></td>
                <td>${stall.owner}</td>
                <td>${stall.category}</td>
                <td><strong>${formatPeso(stallSales)}</strong></td>
                <td><span class="badge ${badgeClass}">${stall.status}</span></td>
                <td>${actionBtn}</td>
            </tr>
        `;
    }).join('');

    document.getElementById('admin-kpi-stalls').textContent = `${activeStalls.length} Stalls`;
    document.getElementById('admin-kpi-sales').textContent = formatPeso(totalCampusSales);

    const logList = document.getElementById('admin-activity-log');
    logList.innerHTML = state.logs.slice(0, 8).map(entry => `<li>${entry}</li>`).join('');
}

function changeStallStatus(stallId, newStatus) {
    const stall = state.stalls.find(s => s.id === stallId);
    if (!stall) return;

    stall.status = newStatus;
    renderAll();
    showToast(`${stall.name} status updated to: ${newStatus}`);
    logActivity(`Admin changed ${stall.name} status to ${newStatus}.`);
}

function handleAddStall(event) {
    event.preventDefault();
    const name = document.getElementById('new-stall-name').value.trim();
    const owner = document.getElementById('new-stall-owner').value.trim();
    const category = document.getElementById('new-stall-category').value.trim();

    state.stalls.push({
        id: Date.now(),
        name,
        owner,
        category,
        status: 'Approved',
        baseSales: 0.00,
        baseOrdersCount: 0,
        items: [
            { id: Date.now() + 1, name: `${name} House Special`, category, price: 65.00, available: true }
        ]
    });

    event.target.reset();
    closeModal('add-stall-modal');
    renderAll();
    showToast(`${name} registered and approved!`);
    logActivity(`Admin registered and approved new stall: ${name} (Owner: ${owner}).`);
}

// ==================== INITIALIZE APP ====================
function renderAll() {
    renderStallFilters();
    renderCustomerMenu();
    renderCart();
    renderCustomerTracking();
    renderVendorDashboard();
    renderAdminPanel();
}

document.addEventListener('DOMContentLoaded', renderAll);
