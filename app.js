const menuContainer = document.getElementById('restaurantGrid');
const loginButton = document.getElementById('loginButton');
const userButton = document.getElementById('userButton');
const cartButton = document.getElementById('cartButton');
const cartPanel = document.getElementById('cartPanel');
const closeCart = document.getElementById('closeCart');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const cartItemsEl = document.getElementById('cartItems');
const checkoutButton = document.getElementById('checkoutButton');
const checkoutPhoneInput = document.getElementById('checkoutPhone');
const checkoutAddressInput = document.getElementById('checkoutAddress');
const ordersContent = document.getElementById('ordersContent');
const adminOrdersEl = document.getElementById('adminOrders');
const adminRevenueEl = document.getElementById('adminRevenue');
const adminOrderList = document.getElementById('adminOrderList');
const toast = document.getElementById('toast');
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');
const profileModal = document.getElementById('profileModal');
const adminModal = document.getElementById('adminModal');
const overlay = document.getElementById('overlay');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const profileForm = document.getElementById('profileForm');
const filtersBar = document.getElementById('filters');
const viewAllButton = document.getElementById('viewAll');
const showRegister = document.getElementById('showRegister');
const closeLogin = document.getElementById('closeLogin');
const closeRegister = document.getElementById('closeRegister');
const closeProfile = document.getElementById('closeProfile');
const closeAdmin = document.getElementById('closeAdmin');
const logoutButton = document.getElementById('logoutButton');
const logoutButtonProfile = document.getElementById('logoutButtonProfile');
const profName = document.getElementById('profName');
const profPhone = document.getElementById('profPhone');
const profAddress = document.getElementById('profAddress');
const profPassword = document.getElementById('profPassword');
const profConfirm = document.getElementById('profConfirm');
const profileError = document.getElementById('profileError');
const openAddItemButton = document.getElementById('openAddItemButton');
const openMenuManagerButton = document.getElementById('openMenuManagerButton');
const openEditProfileButton = document.getElementById('openEditProfileButton');
const addItemModal = document.getElementById('addItemModal');
const closeAddItem = document.getElementById('closeAddItem');
const addItemForm = document.getElementById('addItemForm');
const addItemError = document.getElementById('addItemError');
const newItemPhoto = document.getElementById('newItemPhoto');
const newItemUpload = document.getElementById('newItemUpload');
const newItemAvailability = document.getElementById('newItemAvailability');
const editingItemId = document.getElementById('editingItemId');
const menuManagerModal = document.getElementById('menuManagerModal');
const closeMenuManager = document.getElementById('closeMenuManager');
const closeMenuManagerAlt = document.getElementById('closeMenuManagerAlt');
const addItemFromManagerButton = document.getElementById('addItemFromManagerButton');
const menuManagerList = document.getElementById('menuManagerList');

let meals = [];
let cart = [];
let adminMenuItems = [];
let currentUser = JSON.parse(localStorage.getItem('fooddash-user') || 'null');

const money = value => `৳${value.toLocaleString()}`;

function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
}

async function fetchMenu() {
    const res = await fetch('/api/menu');
    if (!res.ok) throw new Error('Menu load failed');
    meals = await res.json();
}

function renderMeals(category = 'All') {
    const visible = category === 'All' ? meals : meals.filter(m => m.category === category);
    menuContainer.innerHTML = visible.length ? visible.map(m => `<article class="card"><div class="food-image" style="--card-bg:${m.bg || '#f3f3f3'}">${m.image ? `<img src="${encodeURI(m.image)}" alt="${m.itemName}" style="width:96px;height:96px;object-fit:cover;border-radius:12px">` : '🍽'}</div><div class="card-content"><div class="card-top"><div><h3>${m.itemName}</h3><p>${m.description || ''}</p></div><span class="rating">★ ${m.rating || '4.5'}</span></div><div class="card-bottom"><span class="price">${money(m.price)}</span><button class="add-button" data-id="${m.itemId}">+</button></div></div></article>`).join('') : '<p class="empty-cart">No meals found in this category.</p>';
}

function updateCartUI() {
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCount.textContent = count;
    cartTotal.textContent = money(total);
    cartItemsEl.innerHTML = cart.length ? cart.map(item => `<div class="cart-item"><span class="item-emoji">🍽</span><div><h4>${item.itemName}</h4><p>${money(item.price)}</p></div><div class="quantity"><button data-id="${item.id}" class="qty-decrease">−</button><b>${item.qty}</b><button data-id="${item.id}" class="qty-increase">+</button></div></div>`).join('') : '<p class="empty-cart">Your cart is empty.<br>Pick something delicious!</p>';
    checkoutButton.disabled = !cart.length;
}

function toggleCart(open) {
    toggleModal(cartPanel, open);
}

function updateAuthUI() {
    loginButton.classList.toggle('hidden', !!currentUser);
    userButton.classList.toggle('hidden', !currentUser);
    if (currentUser) {
        userButton.textContent = currentUser.role === 'ADMIN' ? 'Admin dashboard' : '👤 ' + currentUser.fullName;
        checkoutPhoneInput.value = currentUser.phone || '';
        checkoutAddressInput.value = currentUser.address || '';
    }
}

function toggleModal(modal, open) {
    modal.classList.toggle('open', open);
    overlay.classList.toggle('show', open);
}

function openLogin() { toggleModal(loginModal, true); }
function closeLoginModal() { toggleModal(loginModal, false); }
function openRegisterModal() { toggleModal(registerModal, true); }
function closeRegisterModal() { toggleModal(registerModal, false); }
function closeAdminModal() { toggleModal(adminModal, false); }

async function loadPhotoOptions() {
    try {
        const res = await fetch('/api/photos');
        if (!res.ok) throw new Error('Unable to load photo list');
        const photos = await res.json();
        newItemPhoto.innerHTML = '<option value="">Select a photo</option>' + photos.map(path => `<option value="${path}">${decodeURIComponent(path.replace('/photos/', ''))}</option>`).join('');
    } catch (err) {
        console.error(err);
        newItemPhoto.innerHTML = '<option value="">Unable to load photos</option>';
    }
}

async function loadMenuManager() {
    if (!currentUser || currentUser.role !== 'ADMIN') return;
    try {
        const res = await fetch('/api/admin/menu-items');
        if (!res.ok) throw new Error('Unable to load menu items');
        const items = await res.json();
        if (!items.length) {
            menuManagerList.innerHTML = '<p class="empty-cart">No menu items found.</p>';
            return;
        }
        adminMenuItems = items;
        menuManagerList.innerHTML = items.map(item => `
            <div class="admin-order" style="display:grid;grid-template-columns:1fr auto; gap:12px;">
                <div>
                    <strong>${item.itemName}</strong> <span style="color:#6c7c76;font-size:13px;">(${item.category})</span>
                    <p style="margin:8px 0 4px;color:#445;">${item.description}</p>
                    <p style="margin:0;color:#17352d; font-weight:700;">${money(item.price)}</p>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px; align-items:flex-end;">
                    <button class="checkout-button edit-item-button" data-id="${item.itemId}">Edit</button>
                    <span style="font-size:12px;color:#6c7c76;">${item.is_available === 'Y' ? 'Available' : 'Hidden'}</span>
                </div>
            </div>
        `).join('');
    } catch (err) {
        menuManagerList.innerHTML = '<p class="empty-cart">Unable to load menu items.</p>';
        console.error(err);
    }
}

async function openAddItemModal(editItem = null) {
    if (!currentUser || currentUser.role !== 'ADMIN') {
        showToast('Only admin can add menu items.');
        return;
    }
    addItemError.textContent = '';
    addItemForm.reset();
    editingItemId.value = editItem ? String(editItem.itemId) : '';
    document.querySelector('#addItemModal h2').textContent = editItem ? 'Edit food item' : 'Add food to menu';
    document.querySelector('#addItemModal .eyebrow').textContent = editItem ? 'EDIT MENU ITEM' : 'NEW MENU ITEM';
    if (editItem) {
        document.getElementById('newItemName').value = editItem.itemName;
        document.getElementById('newItemDescription').value = editItem.description;
        document.getElementById('newItemPrice').value = editItem.price;
        document.getElementById('newItemCategory').value = editItem.category;
        newItemAvailability.value = editItem.is_available;
        await loadPhotoOptions();
        if (editItem.image) newItemPhoto.value = encodeURI(editItem.image);
    } else {
        await loadPhotoOptions();
    }
    newItemUpload.value = '';
    toggleModal(addItemModal, true);
}

function closeAddItemModal() { toggleModal(addItemModal, false); }
function closeMenuManagerModal() { toggleModal(menuManagerModal, false); }

async function addToCart(itemId) {
    if (!currentUser) { showToast('Please login to continue.'); return; }
    if (currentUser.role === 'ADMIN') { showToast('Admin accounts cannot place orders.'); return; }
    const item = meals.find(m => m.itemId === itemId);
    if (!item) return;
    const existing = cart.find(x => x.id === itemId);
    if (existing) existing.qty += 1;
    else cart.push({ id: itemId, itemName: item.itemName, price: item.price, qty: 1 });
    updateCartUI();
}

async function checkout() {
    if (!currentUser || currentUser.role === 'ADMIN') return;
    const phone = checkoutPhoneInput.value.trim();
    const address = checkoutAddressInput.value.trim();
    if (!/^01\d{9}$/.test(phone)) { showToast('Please enter an 11-digit phone number starting with 01.'); return; }
    if (!address) { showToast('Please enter a delivery address.'); return; }
    const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value || 'COD';
    const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.userId, cart, phone, address, paymentMethod })
    });
    const body = await res.json();
    if (!res.ok) { showToast(body.error || 'Checkout failed'); return; }
    cart = [];
    updateCartUI();
    showToast('Order placed successfully!');
    await loadOrders();
}

async function login(email, password) {
    const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'Login failed');
    currentUser = body;
    localStorage.setItem('fooddash-user', JSON.stringify(currentUser));
    updateAuthUI();
}

async function register(data) {
    const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'Registration failed');
}

async function loadOrders() {
    if (!currentUser || currentUser.role === 'ADMIN') {
        ordersContent.innerHTML = 'No orders available.';
        return;
    }
    const res = await fetch(`/api/orders/${currentUser.userId}`);
    if (!res.ok) { ordersContent.innerHTML = 'Unable to load orders.'; return; }
    const orders = await res.json();
    if (!orders.length) { ordersContent.innerHTML = 'No orders yet. Your placed orders will appear here.'; return; }
    ordersContent.innerHTML = orders.map(order => `
    <div class="order-card">
      <div class="order-row">
        <div>
          <strong>Order #${order.orderId}</strong><br>
          <small>${new Date(order.orderDate).toLocaleDateString()}</small>
        </div>
        <div class="order-status"><span class="status">${order.status}</span></div>
        <div><strong>${money(order.totalAmount)}</strong></div>
      </div>
      <div class="order-details open">
        ${order.items.map(item => `<div class="order-item-row"><span class="oi-name">${item.image ? `<img src="${encodeURI(item.image)}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;margin-right:8px;">` : ''}${item.itemName}</span><span class="oi-qty">x${item.quantity}</span><span class="oi-price">${money(item.unitPrice)}</span></div>`).join('')}
        <div class="order-final-contact"><strong>Address:</strong> ${order.deliveryAddress}</div>
        ${order.status === 'PENDING' ? `<div style="margin-top:8px;"><button class="cancel-order-button" data-id="${order.orderId}">Cancel Order</button></div>` : ''}
      </div>
    </div>
  `).join('');
}

async function loadAdminOverview() {
    const res = await fetch('/api/admin/overview');
    if (!res.ok) { adminOrderList.innerHTML = '<p class="empty-cart">Unable to load admin overview.</p>'; return; }
    const body = await res.json();
    adminOrdersEl.textContent = body.stats.totalOrders;
    adminRevenueEl.textContent = money(body.stats.totalRevenue);
    adminOrderList.innerHTML = body.orders.length ? body.orders.map(order => {
        let actions = '';
        if (order.status === 'PENDING') {
            actions = `<button class="admin-action" data-action="confirm" data-id="${order.orderId}">Confirm</button>`;
        } else if (order.status === 'CONFIRMED') {
            actions = `<button class="admin-action" data-action="start-prep" data-id="${order.orderId}">Start Preparing</button>`;
        } else if (order.status === 'PREPARING') {
            actions = `<button class="admin-action" data-action="out-for-delivery" data-id="${order.orderId}">Out for Delivery</button>`;
        } else if (order.status === 'ON_THE_WAY') {
            actions = `<button class="admin-action" data-action="mark-delivered" data-id="${order.orderId}">Mark Delivered</button>`;
        } else if (order.status === 'DELIVERED' || order.status === 'CANCELLED') {
            actions = `<button class="admin-action delete" data-action="delete" data-id="${order.orderId}">Delete</button>`;
        }
        const itemsHtml = order.items && order.items.length ? order.items.map(i => `<div class="admin-order-item"><span style="display:flex;gap:8px;align-items:center;">${i.image ? `<img src="${encodeURI(i.image)}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;">` : ''}<span>${i.itemName}</span></span><span>x${i.quantity}</span><span>${money(i.unitPrice)}</span></div>`).join('') : '<div class="admin-order-item">No items</div>';
        const payment = order.paymentMethod ? `<div class="admin-order-meta">Payment: ${order.paymentMethod}</div>` : '';
        const addr = order.deliveryAddress ? `<div class="admin-order-meta">Address: ${order.deliveryAddress}</div>` : '';
        const customerPhone = order.customerPhone ? `<div class="admin-order-meta">Phone: ${order.customerPhone}</div>` : '';
        return `
          <div class="admin-order">
            <div>
              <strong>Order #${order.orderId}</strong><br>
              <small>${new Date(order.orderDate).toLocaleString()}</small>
              <p class="admin-customer">${order.customerName}</p>
              ${customerPhone}
              ${addr}
              ${payment}
              <div class="admin-order-items">${itemsHtml}</div>
            </div>
            <div>
              <div class="order-right"><strong>${money(order.totalAmount)}</strong><div class="status">${order.status}</div></div>
              <div class="admin-actions">${actions}</div>
            </div>
          </div>
        `;
    }).join('') : '<p class="empty-cart">No customer orders yet.</p>';
}

function logout() {
    currentUser = null;
    localStorage.removeItem('fooddash-user');
    updateAuthUI();
    closeAllModals();
    showToast('Logged out successfully.');
}

loginButton.addEventListener('click', openLogin);
userButton.addEventListener('click', async () => {
    if (currentUser?.role === 'ADMIN') {
        await loadAdminOverview();
        toggleModal(adminModal, true);
    } else {
        openProfileModal();
    }
});

closeProfile.addEventListener('click', () => toggleModal(profileModal, false));
logoutButtonProfile.addEventListener('click', logout);
openAddItemButton.addEventListener('click', () => openAddItemModal());
openMenuManagerButton.addEventListener('click', async () => { await loadMenuManager(); toggleModal(menuManagerModal, true); });
openEditProfileButton.addEventListener('click', () => { closeAdminModal(); openProfileModal(); });
closeAddItem.addEventListener('click', closeAddItemModal);
closeMenuManager.addEventListener('click', closeMenuManagerModal);
closeMenuManagerAlt.addEventListener('click', closeMenuManagerModal);
addItemFromManagerButton.addEventListener('click', () => openAddItemModal());
profileForm.addEventListener('submit', async e => {
    e.preventDefault();
    profileError.textContent = '';
    const name = profName.value.trim();
    const phone = profPhone.value.trim();
    const address = profAddress.value.trim();
    const password = profPassword.value;
    const confirm = profConfirm.value;
    if (!name || !phone || !address) { profileError.textContent = 'Please fill all fields.'; return; }
    if (!/^01\d{9}$/.test(phone)) { profileError.textContent = 'Phone must be 11 digits and start with 01.'; return; }
    if (password && password !== confirm) { profileError.textContent = 'Passwords do not match.'; return; }
    try {
        const res = await fetch('/api/profile', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.userId, name, phone, address, password })
        });
        const body = await res.json();
        if (!res.ok) { profileError.textContent = body.error || 'Profile update failed'; return; }
        currentUser = body;
        localStorage.setItem('fooddash-user', JSON.stringify(currentUser));
        updateAuthUI();
        toggleModal(profileModal, false);
        showToast('Profile updated');
    } catch (err) {
        profileError.textContent = err.message || 'Profile update failed';
    }
});

addItemForm.addEventListener('submit', async e => {
    e.preventDefault();
    addItemError.textContent = '';
    const itemName = document.getElementById('newItemName').value.trim();
    const description = document.getElementById('newItemDescription').value.trim();
    const price = document.getElementById('newItemPrice').value.trim();
    const category = document.getElementById('newItemCategory').value.trim();
    let imageUrl = newItemPhoto.value;
    const uploadedPhoto = newItemUpload.files[0];
    const isAvailable = newItemAvailability.value;
    if (!itemName || !description || !price || !category || (!imageUrl && !uploadedPhoto)) {
        addItemError.textContent = 'Please fill all fields and choose or upload a photo.';
        return;
    }
    try {
        if (uploadedPhoto) {
            const formData = new FormData();
            formData.append('photo', uploadedPhoto);
            const uploadRes = await fetch('/api/admin/upload-photo', { method: 'POST', body: formData });
            const uploadBody = await uploadRes.json();
            if (!uploadRes.ok) { throw new Error(uploadBody.error || 'Photo upload failed'); }
            imageUrl = uploadBody.imageUrl;
        }
        const payload = { itemName, description, price, category, imageUrl, isAvailable };
        const editId = editingItemId.value.trim();
        const method = editId ? 'PUT' : 'POST';
        const url = editId ? `/api/admin/menu-items/${editId}` : '/api/admin/menu-items';
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const body = await res.json();
        if (!res.ok) { addItemError.textContent = body.error || 'Could not save menu item.'; return; }
        await fetchMenu();
        renderMeals('All');
        closeAddItemModal();
        closeMenuManagerModal();
        showToast(editId ? 'Menu item updated successfully.' : 'Menu item added successfully.');
        if (menuManagerModal.classList.contains('open')) await loadMenuManager();
    } catch (err) {
        addItemError.textContent = err.message || 'Could not save menu item.';
    }
});

cartButton.addEventListener('click', () => toggleCart(true));
closeCart.addEventListener('click', () => toggleCart(false));
closeLogin.addEventListener('click', closeLoginModal);
closeRegister.addEventListener('click', closeRegisterModal);
closeAdmin.addEventListener('click', () => toggleModal(adminModal, false));
logoutButton.addEventListener('click', logout);
overlay.addEventListener('click', () => { closeAllModals(); toggleCart(false); });
showRegister.addEventListener('click', e => { e.preventDefault(); closeLoginModal(); openRegisterModal(); });
checkoutButton.addEventListener('click', checkout);
viewAllButton.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(btn => btn.classList.remove('active'));
    document.querySelector('[data-category="All"]').classList.add('active');
    renderMeals('All');
});
filtersBar.addEventListener('click', e => {
    if (!e.target.matches('.filter')) return;
    document.querySelectorAll('.filter').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    renderMeals(e.target.dataset.category);
});
loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    try {
        await login(email, password);
        closeLoginModal();
        showToast(`Welcome, ${currentUser.fullName}!`);
        loadOrders();
    } catch (err) {
        document.getElementById('loginError').textContent = err.message;
    }
});
registerForm.addEventListener('submit', async e => {
    e.preventDefault();
    const data = {
        name: document.getElementById('regName').value.trim(),
        email: document.getElementById('regEmail').value.trim().toLowerCase(),
        phone: document.getElementById('regPhone').value.trim(),
        address: document.getElementById('regAddress').value.trim(),
        password: document.getElementById('regPassword').value,
        confirm: document.getElementById('regConfirm').value
    };
    const errEl = document.getElementById('registerError');
    errEl.textContent = '';
    if (!data.name || !data.email || !data.phone || !data.address || !data.password) {
        errEl.textContent = 'Please fill all fields.';
        return;
    }
    if (!/^01\d{9}$/.test(data.phone)) {
        errEl.textContent = 'Phone must be 11 digits and start with 01.';
        return;
    }
    if (data.password !== data.confirm) {
        errEl.textContent = 'Passwords do not match.';
        return;
    }
    try {
        await register(data);
        closeRegisterModal();
        showToast('Account created. Please login.');
    } catch (err) {
        errEl.textContent = err.message;
    }
});

document.addEventListener('click', async e => {
    if (e.target.matches('.add-button')) addToCart(Number(e.target.dataset.id));
    if (e.target.matches('.qty-increase')) {
        const id = Number(e.target.dataset.id);
        const item = cart.find(i => i.id === id);
        if (item) { item.qty += 1; updateCartUI(); }
    }
    if (e.target.matches('.qty-decrease')) {
        const id = Number(e.target.dataset.id);
        const item = cart.find(i => i.id === id);
        if (item) { item.qty -= 1; if (item.qty <= 0) cart = cart.filter(i => i.id !== id); updateCartUI(); }
    }
    // Admin actions
    if (e.target.matches('.admin-action')) {
        const action = e.target.dataset.action;
        const id = Number(e.target.dataset.id);
        if (action === 'confirm') {
            adminUpdateStatus(id, 'CONFIRMED');
        } else if (action === 'start-prep') {
            adminUpdateStatus(id, 'PREPARING');
        } else if (action === 'out-for-delivery') {
            adminUpdateStatus(id, 'ON_THE_WAY');
        } else if (action === 'mark-delivered') {
            adminUpdateStatus(id, 'DELIVERED');
        } else if (action === 'delete') {
            if (!confirm('Delete this order permanently?')) return;
            adminDeleteOrder(id);
        }
    }
    if (e.target.matches('.edit-item-button')) {
        const itemId = Number(e.target.dataset.id);
        const item = adminMenuItems.find(i => i.itemId === itemId);
        if (item) {
            openAddItemModal(item);
        }
    }
    if (e.target.matches('.cancel-order-button')) {
        const orderId = Number(e.target.dataset.id);
        if (!confirm('Are you sure you want to cancel this order?')) return;
        try {
            const res = await fetch(`/api/orders/${orderId}/cancel`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: currentUser.userId }) });
            const body = await res.json();
            if (!res.ok) { showToast(body.error || 'Cancel failed'); return; }
            showToast('Order cancelled');
            await loadOrders();
            await loadAdminOverview();
        } catch (err) {
            showToast('Cancel failed');
        }
    }
});

async function adminUpdateStatus(orderId, status) {
    try {
        const res = await fetch(`/api/admin/orders/${orderId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        const body = await res.json();
        if (!res.ok) { showToast(body.error || 'Action failed'); return; }
        showToast('Order updated');
        await loadAdminOverview();
    } catch (err) {
        showToast('Action failed');
    }
}

async function adminDeleteOrder(orderId) {
    try {
        const res = await fetch(`/api/admin/orders/${orderId}`, { method: 'DELETE' });
        const body = await res.json();
        if (!res.ok) { showToast(body.error || 'Delete failed'); return; }
        showToast('Order deleted');
        await loadAdminOverview();
    } catch (err) {
        showToast('Delete failed');
    }
}

function closeAllModals() {
    closeLoginModal();
    closeRegisterModal();
    closeAdminModal();
    toggleModal(profileModal, false);
}

function openProfileModal() {
    if (!currentUser) { showToast('Please login to edit your profile.'); return; }
    // prefill
    profName.value = currentUser.fullName || '';
    profPhone.value = currentUser.phone || '';
    profAddress.value = currentUser.address || '';
    profPassword.value = '';
    profConfirm.value = '';
    profileError.textContent = '';
    toggleModal(profileModal, true);
}

async function initApp() {
    try {
        await fetchMenu();
        renderMeals();
        updateCartUI();
        updateAuthUI();
        if (currentUser && currentUser.role !== 'ADMIN') await loadOrders();
    } catch (err) {
        showToast('Unable to load menu.');
        console.error(err);
    }
}

window.addEventListener('DOMContentLoaded', initApp);
