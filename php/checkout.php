<?php
// php/checkout.php
require_once 'config/db.php';
require_login(); // Redirects to login if not authenticated

$logged_user = get_logged_in_user();

$page_title = "Checkout";
$extra_css = ["checkout.css", "reservation.css"]; // Uses some reservation structures for details
require 'includes/header.php';
?>

<div class="checkout-page">
    <!-- Banner -->
    <div class="menu-banner checkout-banner">
        <div class="banner-overlay"></div>
        <div class="banner-content">
            <span class="banner-tag">BESPOKE SERVICES</span>
            <h2>Order Checkout</h2>
            <p>Finalize your selection and experience home-delivered culinary art.</p>
        </div>
    </div>

    <!-- Container -->
    <div class="checkout-container">
        <div class="checkout-grid">
            
            <!-- Left Panel: Form & Payment -->
            <div class="checkout-left-form">
                <div class="checkout-form-section">
                    <h3>Delivery Details</h3>
                    <div class="divider-gold"></div>
                    
                    <form id="checkoutForm">
                        <div class="form-group">
                            <label for="shippingAddress">Delivery / Shipping Address</label>
                            <input 
                                type="text" 
                                id="shippingAddress" 
                                required 
                                placeholder="100 Golden Crest Plaza, Suite 900"
                                value="<?php echo htmlspecialchars($logged_user['address']); ?>"
                                style="width: 100%; background-color: var(--bg-primary); border: 1px solid var(--border-gold); padding: 14px 15px; border-radius: var(--radius-sm); color: var(--text-primary); font-size: 14px;"
                            >
                        </div>
                        
                        <div class="form-group" style="margin-top: 25px;">
                            <h3>Payment Method</h3>
                            <div class="divider-gold"></div>
                            
                            <div class="payment-options">
                                <div class="payment-option-card active" data-method="CARD">
                                    <i data-lucide="credit-card" style="width:24px; height:24px;"></i>
                                    <span>Card Payment</span>
                                </div>
                                <div class="payment-option-card" data-method="UPI">
                                    <i data-lucide="qr-code" style="width:24px; height:24px;"></i>
                                    <span>UPI / Scanner</span>
                                </div>
                                <div class="payment-option-card" data-method="COD">
                                    <i data-lucide="banknote" style="width:24px; height:24px;"></i>
                                    <span>Cash on Delivery</span>
                                </div>
                            </div>
                            
                            <!-- Card Inputs -->
                            <div class="card-input-form" id="cardInputBlock">
                                <div class="form-group">
                                    <label>Cardholder Name</label>
                                    <input type="text" placeholder="Alexander Sterling" class="card-field" style="width: 100%; background-color: var(--bg-primary); border: 1px solid var(--border-gold); padding: 12px; border-radius: var(--radius-sm); color: var(--text-primary);">
                                </div>
                                <div class="form-group-row" style="margin-bottom: 0;">
                                    <div class="form-group">
                                        <label>Card Number</label>
                                        <input type="text" placeholder="1111-2222-3333-4444" class="card-field" style="width: 100%; background-color: var(--bg-primary); border: 1px solid var(--border-gold); padding: 12px; border-radius: var(--radius-sm); color: var(--text-primary);">
                                    </div>
                                    <div class="form-group-row" style="gap: 10px; margin-bottom: 0;">
                                        <div class="form-group">
                                            <label>Expiry</label>
                                            <input type="text" placeholder="12/28" class="card-field" style="width: 100%; background-color: var(--bg-primary); border: 1px solid var(--border-gold); padding: 12px; border-radius: var(--radius-sm); color: var(--text-primary);">
                                        </div>
                                        <div class="form-group">
                                            <label>CVV</label>
                                            <input type="password" placeholder="•••" class="card-field" style="width: 100%; background-color: var(--bg-primary); border: 1px solid var(--border-gold); padding: 12px; border-radius: var(--radius-sm); color: var(--text-primary);">
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- UPI Scan Details -->
                            <div class="upi-input-form" id="upiInputBlock" style="display: none;">
                                <div class="upi-qr-section">
                                    <div class="upi-qr-placeholder">
                                        <!-- Simulate a beautiful QR code using a standard API -->
                                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=grandsterling@bank&pn=TheGrandSterling&am=1&cu=INR" alt="UPI Scan QR" class="upi-qr-img">
                                    </div>
                                    <p>Scan the QR code using any UPI app (GPay, PhonePe, Paytm) to complete payment.</p>
                                </div>
                                <div class="form-group">
                                    <label>Or enter your UPI ID</label>
                                    <input type="text" placeholder="sterling@upi" class="upi-field" style="width: 100%; background-color: var(--bg-primary); border: 1px solid var(--border-gold); padding: 12px; border-radius: var(--radius-sm); color: var(--text-primary);">
                                </div>
                            </div>
                            
                            <!-- COD Notes -->
                            <div class="cod-notes" id="codInputBlock" style="display: none;">
                                <p>Cash on Delivery Selected</p>
                                <span>Please pay in cash or card to our courier when your order arrives. Contact-free delivery available.</span>
                            </div>
                        </div>
                        
                        <div id="checkoutErrorBanner" class="error-banner" style="display: none; margin-top: 20px;"></div>
                        
                        <button type="submit" class="checkout-place-btn" id="placeOrderBtn" style="margin-top: 30px;">
                            <i data-lucide="shield-check" style="width:18px; height:18px;"></i> PLACE SECURE ORDER
                        </button>
                    </form>
                </div>
            </div>
            
            <!-- Right Panel: Summary -->
            <div class="summary-card">
                <h3>Order Platter Summary</h3>
                <div class="divider-gold"></div>
                
                <div class="summary-items-list" id="checkoutSummaryList">
                    <!-- Populated dynamically by JS -->
                </div>
                
                <div class="summary-bill-details">
                    <div class="bill-detail-row">
                        <span>Cart Subtotal</span>
                        <span id="summarySubtotal">₹0.00</span>
                    </div>
                    <div class="bill-detail-row">
                        <span>Luxury Surcharge (5%)</span>
                        <span id="summaryTax">₹0.00</span>
                    </div>
                    <div class="bill-detail-row">
                        <span>Concierge Delivery</span>
                        <span id="summaryDelivery">₹150.00</span>
                    </div>
                    
                    <div class="bill-detail-row total-row">
                        <span>Grand Total</span>
                        <span id="summaryGrandTotal" style="color: var(--gold-primary); font-weight:700;">₹0.00</span>
                    </div>
                </div>
                
                <div class="secure-badge">
                    <i data-lucide="shield" style="width:14px; height:14px;"></i>
                    256-bit SSL Encrypted Transaction
                </div>
            </div>
        </div>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    // 1. Get cart items from localstorage
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty. Redirecting to menu...');
        window.location.href = 'menu.php';
        return;
    }

    const summaryList = document.getElementById('checkoutSummaryList');
    const summarySubtotal = document.getElementById('summarySubtotal');
    const summaryTax = document.getElementById('summaryTax');
    const summaryDelivery = document.getElementById('summaryDelivery');
    const summaryGrandTotal = document.getElementById('summaryGrandTotal');
    const checkoutErrorBanner = document.getElementById('checkoutErrorBanner');

    let subtotal = 0;
    let itemsHtml = '';

    cart.forEach(item => {
        const price = parseFloat(item.price) || 0;
        const total = price * item.quantity;
        subtotal += total;

        itemsHtml += `
            <div class="summary-item-row">
                <span>${item.name} <strong>x${item.quantity}</strong></span>
                <span>₹${total.toFixed(2)}</span>
            </div>
        `;
    });

    summaryList.innerHTML = itemsHtml;
    summarySubtotal.textContent = `₹${subtotal.toFixed(2)}`;
    
    const tax = subtotal * 0.05;
    const delivery = 150.00;
    const grandTotal = subtotal + tax + delivery;

    summaryTax.textContent = `₹${tax.toFixed(2)}`;
    summaryGrandTotal.textContent = `₹${grandTotal.toFixed(2)}`;

    // 2. Handle payment options switching
    let selectedPayment = 'CARD';
    const optionCards = document.querySelectorAll('.payment-option-card');
    const cardBlock = document.getElementById('cardInputBlock');
    const upiBlock = document.getElementById('upiInputBlock');
    const codBlock = document.getElementById('codInputBlock');

    optionCards.forEach(card => {
        card.addEventListener('click', () => {
            optionCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            selectedPayment = card.dataset.method;
            
            // Hide all subforms
            cardBlock.style.display = 'none';
            upiBlock.style.display = 'none';
            codBlock.style.display = 'none';
            
            // Show target
            if (selectedPayment === 'CARD') cardBlock.style.display = 'flex';
            if (selectedPayment === 'UPI') upiBlock.style.display = 'flex';
            if (selectedPayment === 'COD') codBlock.style.display = 'block';
        });
    });

    // 3. Handle Form Submission
    const checkoutForm = document.getElementById('checkoutForm');
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        checkoutErrorBanner.style.display = 'none';

        const shippingAddress = document.getElementById('shippingAddress').value;
        const submitBtn = document.getElementById('placeOrderBtn');

        // Simple validation for card/upi
        if (selectedPayment === 'CARD') {
            const cardFields = document.querySelectorAll('.card-field');
            let invalid = false;
            cardFields.forEach(f => { if(!f.value) invalid = true; });
            if (invalid) {
                showError('Please complete all credit/debit card fields.');
                return;
            }
        } else if (selectedPayment === 'UPI') {
            const upiId = document.querySelector('.upi-field').value;
            if (!upiId) {
                showError('Please enter your UPI ID.');
                return;
            }
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i data-lucide="loader" style="width:18px; height:18px; animation: spin 1s infinite linear;"></i> PROCESSING SECURE TRANSACTION...`;
        if (typeof lucide !== 'undefined') lucide.createIcons();

        // Send checkout details to API
        fetch('api/order.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                items: cart,
                shippingAddress,
                paymentMethod: selectedPayment,
                totalAmount: grandTotal
            })
        })
        .then(res => {
            if (res.ok) return res.json();
            return res.json().then(err => { throw err; });
        })
        .then(data => {
            // Clear cart
            clearCart();
            // Redirect to confirmation screen
            window.location.href = `confirmation.php?id=${data._id}`;
        })
        .catch(err => {
            showError(err.message || 'Payment simulation failed. Please try again.');
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<i data-lucide="shield-check" style="width:18px; height:18px;"></i> PLACE SECURE ORDER`;
            if (typeof lucide !== 'undefined') lucide.createIcons();
        });
    });

    function showError(msg) {
        checkoutErrorBanner.textContent = msg;
        checkoutErrorBanner.style.display = 'block';
        window.scrollTo(0, document.body.scrollHeight);
    }
});
</script>

<?php require 'includes/footer.php'; ?>
