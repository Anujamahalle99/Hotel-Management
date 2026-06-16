<?php
// php/profile.php
require_once 'config/db.php';
require_login();

$logged_user = get_logged_in_user();

// Fetch orders and reservations directly in PHP
$all_orders = get_collection('orders');
$user_orders = array_filter($all_orders, function($o) use ($logged_user) {
    return isset($o['user']) && $o['user'] === $logged_user['_id'];
});
// Sort orders by date descending
usort($user_orders, function($a, $b) {
    return strtotime($b['date']) - strtotime($a['date']);
});

$all_bookings = get_collection('bookings');
$user_bookings = array_filter($all_bookings, function($b) use ($logged_user) {
    return isset($b['user']) && $b['user'] === $logged_user['_id'];
});
// Sort reservations by date descending
usort($user_bookings, function($a, $b) {
    return strtotime($b['date']) - strtotime($a['date']);
});

$page_title = "My Account Dashboard";
$extra_css = ["profile.css"];
require 'includes/header.php';
?>

<div class="profile-page">
    <div class="profile-container">
        
        <!-- Sidebar -->
        <div class="profile-sidebar fade-in">
            <div class="profile-user-card">
                <div class="avatar-circle">
                    <?php 
                        $words = explode(' ', $logged_user['name']);
                        $initials = '';
                        foreach ($words as $w) {
                            $initials .= strtoupper(substr($w, 0, 1));
                        }
                        echo htmlspecialchars(substr($initials, 0, 2));
                    ?>
                </div>
                <h4><?php echo htmlspecialchars($logged_user['name']); ?></h4>
                <span class="user-role-badge"><?php echo htmlspecialchars($logged_user['role']); ?> Customer</span>
                
                <div class="user-quick-details">
                    <div class="quick-row">
                        <i data-lucide="mail" style="width:16px;"></i>
                        <span><?php echo htmlspecialchars($logged_user['email']); ?></span>
                    </div>
                    <div class="quick-row">
                        <i data-lucide="phone" style="width:16px;"></i>
                        <span><?php echo htmlspecialchars($logged_user['phone'] ?: 'No phone provided'); ?></span>
                    </div>
                    <div class="quick-row">
                        <i data-lucide="map-pin" style="width:16px;"></i>
                        <span><?php echo htmlspecialchars($logged_user['address'] ?: 'No address provided'); ?></span>
                    </div>
                </div>
            </div>

            <!-- Tab selectors -->
            <div class="profile-tabs-selector">
                <button class="tab-btn active" data-target="ordersPanel">
                    <i data-lucide="shopping-bag" style="width:16px;"></i> Order History
                </button>
                <button class="tab-btn" data-target="bookingsPanel">
                    <i data-lucide="calendar" style="width:16px;"></i> Table Reservations
                </button>
                <button class="tab-btn" data-target="editProfilePanel">
                    <i data-lucide="settings" style="width:16px;"></i> Edit Profile Details
                </button>
            </div>
        </div>

        <!-- Main Panel Content -->
        <div class="profile-panel-card fade-in">
            
            <!-- 1. Orders Panel -->
            <div class="profile-tab-panel" id="ordersPanel">
                <h3>Your Order History</h3>
                <div class="divider-gold"></div>

                <?php if (count($user_orders) > 0): ?>
                    <div class="orders-list">
                        <?php foreach ($user_orders as $order): ?>
                            <div class="order-history-card">
                                <div class="order-card-header">
                                    <div>
                                        <span class="order-ref-label">Reference ID</span>
                                        <h5><?php echo htmlspecialchars($order['trackingNumber']); ?></h5>
                                    </div>
                                    <span class="order-status-badge <?php echo htmlspecialchars(strtolower(str_replace(' ', '-', $order['orderStatus']))); ?>">
                                        <?php echo htmlspecialchars($order['orderStatus']); ?>
                                    </span>
                                </div>
                                
                                <div class="order-card-details">
                                    <div class="order-items-summary">
                                        <span><strong>Menu Platter:</strong></span>
                                        <?php foreach ($order['items'] as $item): ?>
                                            <span>• <?php echo htmlspecialchars($item['name']); ?> <strong>x<?php echo htmlspecialchars($item['quantity']); ?></strong></span>
                                        <?php endforeach; ?>
                                    </div>
                                    
                                    <div class="order-financials">
                                        <span>Placed: <strong><?php echo date('M j, Y', strtotime($order['date'])); ?></strong></span>
                                        <span>Amount: <strong style="color: var(--gold-primary);">₹<?php echo number_format($order['totalAmount'], 2); ?></strong></span>
                                    </div>
                                </div>

                                <div class="order-card-footer">
                                    <span>Method: <?php echo htmlspecialchars($order['paymentMethod']); ?> (<?php echo htmlspecialchars($order['paymentStatus']); ?>)</span>
                                    <a href="confirmation.php?id=<?php echo $order['_id']; ?>" class="track-order-btn-link">Track Platter</a>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                <?php else: ?>
                    <div class="panel-empty-state">
                        <i data-lucide="shopping-bag" style="width: 48px; height: 48px; opacity: 0.5;"></i>
                        <p>You haven't ordered any premium platters yet.</p>
                        <a href="menu.php" class="go-shop-btn">Order Food Now</a>
                    </div>
                <?php endif; ?>
            </div>

            <!-- 2. Reservations Panel -->
            <div class="profile-tab-panel" id="bookingsPanel" style="display: none;">
                <h3>Your Table Reservations</h3>
                <div class="divider-gold"></div>

                <?php if (count($user_bookings) > 0): ?>
                    <div class="bookings-list">
                        <?php foreach ($user_bookings as $booking): ?>
                            <div class="booking-history-card">
                                <div class="booking-card-header">
                                    <div>
                                        <span class="booking-label">Reservation ID</span>
                                        <h5>#<?php echo htmlspecialchars(substr($booking['_id'], 0, 8)); ?></h5>
                                    </div>
                                    <span class="booking-status-badge <?php echo htmlspecialchars(strtolower($booking['status'])); ?>">
                                        <?php echo htmlspecialchars($booking['status']); ?>
                                    </span>
                                </div>
                                
                                <div class="booking-card-body">
                                    <div class="booking-info-row">
                                        <span>Reservation Date</span>
                                        <strong><?php echo date('F j, Y', strtotime($booking['date'])); ?></strong>
                                    </div>
                                    <div class="booking-info-row">
                                        <span>Time Slot</span>
                                        <strong><?php echo htmlspecialchars($booking['timeSlot']); ?></strong>
                                    </div>
                                    <div class="booking-info-row">
                                        <span>Placement / Table</span>
                                        <strong class="gold-highlight"><?php echo $booking['tableNumber'] !== 'Unassigned' ? 'Table ' . htmlspecialchars($booking['tableNumber']) : 'Pending Concierge Setup'; ?></strong>
                                    </div>
                                </div>

                                <div style="display: flex; justify-content: space-between; font-size:12px; color: var(--text-secondary); border-top: 1px solid rgba(255,255,255,0.03); padding-top: 12px; margin-top: 5px;">
                                    <span>Registered Name: <?php echo htmlspecialchars($booking['name']); ?></span>
                                    <span>Guests: <?php echo htmlspecialchars($booking['guests']); ?> Persons</span>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                <?php else: ?>
                    <div class="panel-empty-state">
                        <i data-lucide="calendar" style="width: 48px; height: 48px; opacity: 0.5;"></i>
                        <p>No table reservations booked on your behalf.</p>
                        <a href="reservation.php" class="go-shop-btn">Reserve a Table</a>
                    </div>
                <?php endif; ?>
            </div>

            <!-- 3. Edit Profile Panel -->
            <div class="profile-tab-panel" id="editProfilePanel" style="display: none;">
                <h3>Edit Profile Details</h3>
                <div class="divider-gold"></div>

                <div id="profileUpdateSuccess" class="success-banner-alert" style="display: none;">
                    <i data-lucide="check-circle" style="width:18px;"></i>
                    Profile updated successfully!
                </div>

                <form class="profile-edit-form" id="profileEditForm">
                    <div class="form-group">
                        <label for="editName">Full Name</label>
                        <input type="text" id="editName" required value="<?php echo htmlspecialchars($logged_user['name']); ?>">
                    </div>

                    <div class="form-group">
                        <label for="editPhone">Phone Number</label>
                        <input type="tel" id="editPhone" value="<?php echo htmlspecialchars($logged_user['phone']); ?>">
                    </div>

                    <div class="form-group">
                        <label for="editAddress">Address</label>
                        <input type="text" id="editAddress" value="<?php echo htmlspecialchars($logged_user['address']); ?>">
                    </div>

                    <div class="form-group">
                        <label for="editPassword">New Password (leave blank to keep current)</label>
                        <input type="password" id="editPassword" placeholder="••••••••">
                    </div>

                    <div id="profileErrorBanner" class="error-banner" style="display: none;"></div>

                    <button type="submit" class="save-profile-btn" id="saveProfileBtn">SAVE PROFILE CHANGES</button>
                </form>
            </div>

        </div>

    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    // 1. Sidebar Panel Tabs switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.profile-tab-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const targetId = btn.dataset.target;
            tabPanels.forEach(panel => {
                panel.style.display = panel.id === targetId ? 'block' : 'none';
            });
        });
    });

    // 2. Profile Changes submission
    const profileEditForm = document.getElementById('profileEditForm');
    const profileErrorBanner = document.getElementById('profileErrorBanner');
    const profileUpdateSuccess = document.getElementById('profileUpdateSuccess');

    if (profileEditForm) {
        profileEditForm.addEventListener('submit', (e) => {
            e.preventDefault();
            profileErrorBanner.style.display = 'none';
            profileUpdateSuccess.style.display = 'none';

            const name = document.getElementById('editName').value;
            const phone = document.getElementById('editPhone').value;
            const address = document.getElementById('editAddress').value;
            const password = document.getElementById('editPassword').value;

            const saveBtn = document.getElementById('saveProfileBtn');
            saveBtn.textContent = 'Saving Changes...';
            saveBtn.disabled = true;

            fetch('api/auth.php?action=update_profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, phone, address, password })
            })
            .then(res => {
                if (res.ok) return res.json();
                return res.json().then(err => { throw err; });
            })
            .then(data => {
                profileUpdateSuccess.style.display = 'flex';
                saveBtn.textContent = 'SAVE PROFILE CHANGES';
                saveBtn.disabled = false;
                
                // Clear password field
                document.getElementById('editPassword').value = '';
                
                // Reload page after a delay to sync the header user labels
                setTimeout(() => {
                    window.location.reload();
                }, 1200);
            })
            .catch(err => {
                profileErrorBanner.textContent = err.message || 'Failed to update profile details.';
                profileErrorBanner.style.display = 'block';
                saveBtn.textContent = 'SAVE PROFILE CHANGES';
                saveBtn.disabled = false;
            });
        });
    }
});
</script>

<?php require 'includes/footer.php'; ?>
