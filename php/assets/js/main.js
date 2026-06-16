// php/assets/js/main.js

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 2. Navbar scroll effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 3. Mobile Menu Drawer
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const mobileDrawer = document.getElementById('mobileDrawer');
    if (mobileMenuToggle && mobileDrawer) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileDrawer.classList.toggle('open');
            const icon = mobileMenuToggle.querySelector('i');
            if (icon) {
                const isOpen = mobileDrawer.classList.contains('open');
                icon.setAttribute('data-lucide', isOpen ? 'x' : 'menu');
                lucide.createIcons();
            }
        });
    }

    // 4. Cart Drawer Logic
    const cartTriggerBtn = document.getElementById('cartTriggerBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartDrawerOverlay = document.getElementById('cartDrawerOverlay');
    const checkoutCartBtn = document.getElementById('checkoutCartBtn');

    if (cartTriggerBtn && cartDrawer && cartDrawerOverlay) {
        cartTriggerBtn.addEventListener('click', () => {
            cartDrawer.classList.add('open');
            cartDrawerOverlay.classList.add('open');
            renderCart();
        });
    }

    if (closeCartBtn && cartDrawer && cartDrawerOverlay) {
        const closeCart = () => {
            cartDrawer.classList.remove('open');
            cartDrawerOverlay.classList.remove('open');
        };
        closeCartBtn.addEventListener('click', closeCart);
        cartDrawerOverlay.addEventListener('click', closeCart);
    }

    // Initialize Cart in LocalStorage
    let cart = JSON.parse(localStorage.getItem('grand_sterling_cart')) || [];

    window.getCart = () => cart;

    window.saveCart = () => {
        localStorage.setItem('grand_sterling_cart', JSON.stringify(cart));
        updateCartBadge();
    };

    window.addToCart = (item) => {
        const existing = cart.find(i => i.id === item.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...item, quantity: 1 });
        }
        window.saveCart();
        // Open cart drawer automatically to show added item
        if (cartDrawer && cartDrawerOverlay) {
            cartDrawer.classList.add('open');
            cartDrawerOverlay.classList.add('open');
            renderCart();
        }
    };

    window.removeFromCart = (itemId) => {
        cart = cart.filter(i => i.id !== itemId);
        window.saveCart();
        renderCart();
    };

    window.updateQty = (itemId, change) => {
        const item = cart.find(i => i.id === itemId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.id !== itemId);
            }
            window.saveCart();
            renderCart();
        }
    };

    window.clearCart = () => {
        cart = [];
        window.saveCart();
        renderCart();
    };

    function updateCartBadge() {
        const badge = document.getElementById('cartBadgeCount');
        if (!badge) return;
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (totalItems > 0) {
            badge.textContent = totalItems;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }

    function renderCart() {
        const container = document.getElementById('cartItemsContainer');
        const subtotalEl = document.getElementById('cartSubtotalVal');
        if (!container || !subtotalEl) return;

        if (cart.length === 0) {
            container.innerHTML = `
                <div class="cart-empty-message">
                    <i data-lucide="shopping-bag" style="width: 48px; height: 48px; opacity: 0.5;"></i>
                    <p>Your cart is empty</p>
                    <span>Add items from our premium menu to begin.</span>
                </div>
            `;
            subtotalEl.textContent = '₹0.00';
            if (typeof lucide !== 'undefined') lucide.createIcons();
            return;
        }

        let html = '';
        let subtotal = 0;

        cart.forEach(item => {
            const price = parseFloat(item.price) || 0;
            const itemTotal = price * item.quantity;
            subtotal += itemTotal;

            html += `
                <div class="cart-item-card">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">₹${price.toFixed(2)}</div>
                        <div class="cart-item-qty-control">
                            <button onclick="updateQty('${item.id}', -1)"><i data-lucide="minus" style="width:12px;"></i></button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQty('${item.id}', 1)"><i data-lucide="plus" style="width:12px;"></i></button>
                        </div>
                    </div>
                    <button class="item-delete-btn" onclick="removeFromCart('${item.id}')">
                        <i data-lucide="trash-2" style="width:16px;"></i>
                    </button>
                </div>
            `;
        });

        container.innerHTML = html;
        subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    // Redirect to checkout
    if (checkoutCartBtn) {
        checkoutCartBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert('Your cart is empty.');
                return;
            }
            window.location.href = 'checkout.php';
        });
    }

    // Initial load updates
    updateCartBadge();

    // 5. Logout Listener
    const logoutBtn = document.getElementById('logoutBtn');
    const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');

    const handleLogout = (e) => {
        e.preventDefault();
        fetch('api/auth.php?action=logout', { method: 'POST' })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    window.location.href = 'index.php';
                }
            })
            .catch(err => {
                console.error('Logout error:', err);
                window.location.href = 'index.php';
            });
    };

    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (mobileLogoutBtn) mobileLogoutBtn.addEventListener('click', handleLogout);
});
