<?php
// php/admin_dashboard.php
require_once 'config/db.php';
require_admin(); // Restricts to admins only

$logged_user = get_logged_in_user();

// Fetch statistics and lists directly in PHP
$orders = get_collection('orders');
$bookings = get_collection('bookings');
$foods = get_collection('food');

// Calculate metric totals
$totalRevenue = 0;
$activeOrders = 0;
foreach ($orders as $order) {
    $paymentStatus = isset($order['paymentStatus']) ? $order['paymentStatus'] : '';
    $orderStatus = isset($order['orderStatus']) ? $order['orderStatus'] : 'Placed';
    $totalAmount = isset($order['totalAmount']) ? floatval($order['totalAmount']) : 0;
    
    if ($paymentStatus === 'Paid' || $orderStatus === 'Delivered') {
        $totalRevenue += $totalAmount;
    }
    if ($orderStatus !== 'Delivered') {
        $activeOrders++;
    }
}

$activeBookings = 0;
foreach ($bookings as $b) {
    if ($b['status'] === 'Pending') {
        $activeBookings++;
    }
}

// Generate last 7 days sales data for dynamic SVG chart
$dateMap = [];
for ($i = 6; $i >= 0; $i--) {
    $d = new DateTime();
    $d->modify("-$i days");
    $dateStr = $d->format('M j');
    $dateMap[$dateStr] = 0;
}
foreach ($orders as $order) {
    $dateVal = isset($order['createdAt']) ? $order['createdAt'] : (isset($order['date']) ? $order['date'] : '');
    if (!$dateVal) continue;
    
    $orderDate = new DateTime($dateVal);
    $dateStr = $orderDate->format('M j');
    if (isset($dateMap[$dateStr])) {
        $dateMap[$dateStr] += floatval($order['totalAmount']);
    }
}

// Find max sales value to scale the SVG chart height
$maxSalesVal = 100;
foreach ($dateMap as $val) {
    if ($val > $maxSalesVal) {
        $maxSalesVal = $val;
    }
}

$page_title = "Admin Concierge Dashboard";
$extra_css = ["admin.css"];
require 'includes/header.php';
?>

<div class="admin-page">
    <div class="admin-container">
        
        <!-- Sidebar -->
        <div class="admin-sidebar fade-in">
            <div class="admin-profile-badge">
                <i data-lucide="shield-check" style="width: 32px; height: 32px; color: var(--gold-primary);"></i>
                <div>
                    <h4><?php echo htmlspecialchars($logged_user['name']); ?></h4>
                    <span>SYSTEM ADMIN</span>
                </div>
            </div>

            <div class="admin-tabs">
                <button class="admin-tab-btn active" data-target="overviewPanel">
                    <i data-lucide="line-chart" style="width:16px;"></i> Analytics Overview
                </button>
                <button class="admin-tab-btn" data-target="foodPanel">
                    <i data-lucide="chef-hat" style="width:16px;"></i> Manage Food Menu
                </button>
                <button class="admin-tab-btn" data-target="bookingsPanel">
                    <i data-lucide="calendar" style="width:16px;"></i> Table Reservations
                </button>
                <button class="admin-tab-btn" data-target="ordersPanel">
                    <i data-lucide="shopping-bag" style="width:16px;"></i> Customer Orders
                </button>
            </div>
        </div>

        <!-- Panels Container -->
        <div class="admin-panel-card fade-in">
            <div id="adminGlobalSuccess" class="admin-success-alert" style="display: none;"></div>
            <div id="adminGlobalError" class="admin-error-alert" style="display: none;"></div>
            
            <!-- PANEL 1: OVERVIEW -->
            <div class="admin-tab-panel" id="overviewPanel">
                <h3>System Analytics Overview</h3>
                <div class="divider-gold"></div>

                <div class="stats-kpi-grid">
                    <div class="kpi-card">
                        <div class="kpi-icon-wrapper"><i data-lucide="indian-rupee"></i></div>
                        <div>
                            <span>Total Revenue</span>
                            <h4>₹<?php echo number_format($totalRevenue, 2); ?></h4>
                        </div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon-wrapper"><i data-lucide="shopping-bag"></i></div>
                        <div>
                            <span>Total Orders</span>
                            <h4><?php echo count($orders); ?></h4>
                        </div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon-wrapper"><i data-lucide="truck"></i></div>
                        <div>
                            <span>Active Platters</span>
                            <h4><?php echo $activeOrders; ?></h4>
                        </div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon-wrapper"><i data-lucide="calendar"></i></div>
                        <div>
                            <span>Pending Bookings</span>
                            <h4><?php echo $activeBookings; ?></h4>
                        </div>
                    </div>
                </div>

                <!-- Custom SVG Chart -->
                <div class="analytics-chart-container">
                    <h4>Sales Performance (Last 7 Days)</h4>
                    <div class="svg-chart-wrapper">
                        <!-- Premium Dark Theme SVG Chart -->
                        <svg class="analytics-svg" viewBox="0 0 700 250" width="100%" height="250" style="background-color: var(--bg-secondary); border-radius: var(--radius-sm); border: 1px solid var(--border-dark);">
                            <!-- Grid Lines -->
                            <line x1="50" y1="50" x2="650" y2="50" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
                            <line x1="50" y1="100" x2="650" y2="100" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
                            <line x1="50" y1="150" x2="650" y2="150" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
                            <line x1="50" y1="200" x2="650" y2="200" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
                            
                            <?php 
                            $xOffset = 50;
                            $chartWidth = 600;
                            $count = count($dateMap);
                            $step = $chartWidth / ($count - 1);
                            $idx = 0;
                            $points = [];
                            
                            foreach ($dateMap as $label => $salesVal) {
                                // Calculate coordinates
                                $x = $xOffset + ($idx * $step);
                                // Scale y-axis (200 is bottom line, 50 is top line. Range = 150px)
                                $y = 200 - (($salesVal / $maxSalesVal) * 130);
                                $points[] = "$x,$y";
                                
                                // Draw bar/column
                                ?>
                                <rect x="<?php echo $x - 12; ?>" y="<?php echo $y; ?>" width="24" height="<?php echo 200 - $y; ?>" fill="url(#goldGrad)" rx="2" style="opacity: 0.85;"/>
                                
                                <!-- Label -->
                                <text x="<?php echo $x; ?>" y="222" fill="var(--text-secondary)" font-size="10" text-anchor="middle"><?php echo $label; ?></text>
                                
                                <!-- Hover value -->
                                <text x="<?php echo $x; ?>" y="<?php echo $y - 8; ?>" fill="var(--gold-primary)" font-size="10" font-weight="600" text-anchor="middle">₹<?php echo number_format($salesVal); ?></text>
                                <?php
                                $idx++;
                            }
                            ?>
                            
                            <!-- Definitions for gradient -->
                            <defs>
                                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stop-color="#F3E5AB"/>
                                    <stop offset="50%" stop-color="#D4AF37"/>
                                    <stop offset="100%" stop-color="#AA7C11"/>
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                </div>
            </div>

            <!-- PANEL 2: FOOD MENU -->
            <div class="admin-tab-panel" id="foodPanel" style="display: none;">
                <div class="panel-card-header">
                    <h3>Manage Food Menu List</h3>
                    <button class="add-dish-trigger-btn" id="addDishTrigger">
                        <i data-lucide="plus" style="width:16px;"></i> Add New Dish
                    </button>
                </div>
                <div class="divider-gold"></div>

                <!-- Add/Edit Dish Form overlay (hidden by default) -->
                <div id="dishFormContainer" style="display: none;">
                    <form id="dishForm" class="dish-crud-form">
                        <h4 id="dishFormTitle">Create New Menu Item</h4>
                        <input type="hidden" id="dishFormId" value="">
                        
                        <div class="form-group-row">
                            <div class="form-group">
                                <label for="dishName">Dish Name</label>
                                <input type="text" id="dishName" required placeholder="A5 Japanese Wagyu Steak">
                            </div>
                            <div class="form-group">
                                <label for="dishPrice">Price (₹)</label>
                                <input type="number" step="0.01" id="dishPrice" required placeholder="4500.00">
                            </div>
                        </div>

                        <div class="form-group-row">
                            <div class="form-group">
                                <label for="dishCategory">Category</label>
                                <select id="dishCategory" required>
                                    <option value="Starter">Starter</option>
                                    <option value="Main Course">Main Course</option>
                                    <option value="Dessert">Dessert</option>
                                    <option value="Beverages">Beverages</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="dishImage">Image URL</label>
                                <input type="url" id="dishImage" required placeholder="https://images.unsplash.com/...">
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="dishDesc">Description</label>
                            <textarea id="dishDesc" required rows="3" placeholder="Describe the luxury texture, rare ingredients..."></textarea>
                        </div>

                        <div class="form-checkbox-group">
                            <input type="checkbox" id="dishAvailable" checked>
                            <label for="dishAvailable">Item Available in Stock</label>
                        </div>

                        <div class="form-actions-crud">
                            <button type="submit" class="save-dish-btn" id="saveDishBtn">Save Menu Item</button>
                            <button type="button" class="cancel-dish-btn" id="cancelDishBtn">Cancel</button>
                        </div>
                    </form>
                </div>

                <!-- Table List -->
                <div class="table-responsive">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Platter Image</th>
                                <th>Name & Details</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Availability</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($foods as $food): ?>
                                <tr>
                                    <td>
                                        <img src="<?php echo htmlspecialchars($food['image']); ?>" alt="thumbnail" class="table-thumbnail-img" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80'">
                                    </td>
                                    <td>
                                        <span class="table-row-primary"><?php echo htmlspecialchars($food['name']); ?></span>
                                        <span class="table-row-secondary"><?php echo htmlspecialchars(substr($food['description'], 0, 70)) . '...'; ?></span>
                                    </td>
                                    <td><?php echo htmlspecialchars($food['category']); ?></td>
                                    <td class="table-row-primary">₹<?php echo number_format($food['price'], 2); ?></td>
                                    <td>
                                        <?php if ($food['available'] === true || $food['available'] === "true" || $food['available'] === 1): ?>
                                            <span class="table-status-label active">In Stock</span>
                                        <?php else: ?>
                                            <span class="table-status-label oos">Sold Out</span>
                                        <?php endif; ?>
                                    </td>
                                    <td>
                                        <div class="actions-cell">
                                            <button class="edit-btn-admin" onclick="editDish(<?php echo htmlspecialchars(json_encode($food)); ?>)">
                                                <i data-lucide="edit-3" style="width:16px;"></i>
                                            </button>
                                            <button class="delete-btn-admin" onclick="deleteDish('<?php echo $food['_id']; ?>')">
                                                <i data-lucide="trash-2" style="width:16px;"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- PANEL 3: TABLE RESERVATIONS -->
            <div class="admin-tab-panel" id="bookingsPanel" style="display: none;">
                <h3>Table Reservations Management</h3>
                <div class="divider-gold"></div>

                <div class="table-responsive">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Customer Name</th>
                                <th>Date & Time Slot</th>
                                <th>Guests</th>
                                <th>Table Number</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($bookings as $booking): ?>
                                <tr>
                                    <td>
                                        <span class="table-row-primary"><?php echo htmlspecialchars($booking['name']); ?></span>
                                        <span class="table-row-secondary"><?php echo htmlspecialchars($booking['email']); ?> | <?php echo htmlspecialchars($booking['phone']); ?></span>
                                    </td>
                                    <td>
                                        <span class="table-row-primary"><?php echo date('F j, Y', strtotime($booking['date'])); ?></span>
                                        <span class="table-row-secondary"><?php echo htmlspecialchars($booking['timeSlot']); ?></span>
                                    </td>
                                    <td class="table-row-primary"><?php echo htmlspecialchars($booking['guests']); ?> Persons</td>
                                    <td>
                                        <!-- Table Inline edit -->
                                        <div class="table-inline-assign">
                                            <input type="text" id="assignInput-<?php echo $booking['_id']; ?>" value="<?php echo htmlspecialchars($booking['tableNumber']); ?>" class="table-assign-input">
                                            <button class="confirm-assign-btn" onclick="updateBooking('<?php echo $booking['_id']; ?>', 'table')" title="Save table">
                                                <i data-lucide="check" style="width:14px; height:14px;"></i>
                                            </button>
                                        </div>
                                    </td>
                                    <td>
                                        <select onchange="updateBooking('<?php echo $booking['_id']; ?>', 'status', this.value)" class="status-select-dropdown <?php echo htmlspecialchars(strtolower($booking['status'])); ?>">
                                            <option value="Pending" <?php echo $booking['status'] === 'Pending' ? 'selected' : ''; ?>>Pending</option>
                                            <option value="Confirmed" <?php echo $booking['status'] === 'Confirmed' ? 'selected' : ''; ?>>Confirmed</option>
                                            <option value="Cancelled" <?php echo $booking['status'] === 'Cancelled' ? 'selected' : ''; ?>>Cancelled</option>
                                        </select>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- PANEL 4: CUSTOMER ORDERS -->
            <div class="admin-tab-panel" id="ordersPanel" style="display: none;">
                <h3>Customer Food Orders List</h3>
                <div class="divider-gold"></div>

                <div class="table-responsive">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Tracking & Customer</th>
                                <th>Items Ordered</th>
                                <th>Total Amount</th>
                                <th>Payment Details</th>
                                <th>Order Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($orders as $order): ?>
                                <tr>
                                    <td>
                                        <span class="table-row-primary" style="color: var(--gold-primary);"><?php echo htmlspecialchars($order['trackingNumber']); ?></span>
                                        <span class="table-row-secondary"><?php echo htmlspecialchars($order['userName']); ?></span>
                                        <span class="table-row-secondary" style="font-size:11px;"><?php echo date('M j, g:i A', strtotime($order['date'])); ?></span>
                                    </td>
                                    <td>
                                        <div class="order-items-summary" style="font-size: 12px;">
                                            <?php foreach ($order['items'] as $item): ?>
                                                <span>• <?php echo htmlspecialchars($item['name']); ?> <strong>x<?php echo htmlspecialchars($item['quantity']); ?></strong></span>
                                            <?php endforeach; ?>
                                        </div>
                                    </td>
                                    <td class="table-row-primary">₹<?php echo number_format($order['totalAmount'], 2); ?></td>
                                    <td>
                                        <span class="table-row-primary"><?php echo htmlspecialchars($order['paymentMethod']); ?></span>
                                        <select onchange="updateOrder('<?php echo $order['_id']; ?>', 'payment', this.value)" class="payment-select-dropdown">
                                            <option value="Pending" <?php echo $order['paymentStatus'] === 'Pending' ? 'selected' : ''; ?>>Pending</option>
                                            <option value="Paid" <?php echo $order['paymentStatus'] === 'Paid' ? 'selected' : ''; ?>>Paid</option>
                                        </select>
                                    </td>
                                    <td>
                                        <select onchange="updateOrder('<?php echo $order['_id']; ?>', 'status', this.value)" class="status-select-dropdown">
                                            <option value="Placed" <?php echo $order['orderStatus'] === 'Placed' ? 'selected' : ''; ?>>Placed</option>
                                            <option value="Preparing" <?php echo $order['orderStatus'] === 'Preparing' ? 'selected' : ''; ?>>Preparing</option>
                                            <option value="Out for Delivery" <?php echo $order['orderStatus'] === 'Out for Delivery' ? 'selected' : ''; ?>>Out for Delivery</option>
                                            <option value="Delivered" <?php echo $order['orderStatus'] === 'Delivered' ? 'selected' : ''; ?>>Delivered</option>
                                        </select>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    // 1. Sidebar tab selection controls
    const tabBtns = document.querySelectorAll('.admin-tab-btn');
    const tabPanels = document.querySelectorAll('.admin-tab-panel');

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

    // 2. Alert helper functions
    const successAlert = document.getElementById('adminGlobalSuccess');
    const errorAlert = document.getElementById('adminGlobalError');

    function showSuccess(msg) {
        successAlert.innerHTML = `<i data-lucide="check-circle" style="width:18px;"></i> ` + msg;
        successAlert.style.display = 'flex';
        if (typeof lucide !== 'undefined') lucide.createIcons();
        window.scrollTo(0, 0);
        setTimeout(() => successAlert.style.display = 'none', 4000);
    }

    function showError(msg) {
        errorAlert.innerHTML = `<i data-lucide="alert-triangle" style="width:18px;"></i> ` + msg;
        errorAlert.style.display = 'flex';
        if (typeof lucide !== 'undefined') lucide.createIcons();
        window.scrollTo(0, 0);
        setTimeout(() => errorAlert.style.display = 'none', 4000);
    }

    // 3. Manage Food Menu CRUD operations
    const dishFormContainer = document.getElementById('dishFormContainer');
    const dishForm = document.getElementById('dishForm');
    const addDishTrigger = document.getElementById('addDishTrigger');
    const cancelDishBtn = document.getElementById('cancelDishBtn');

    if (addDishTrigger) {
        addDishTrigger.addEventListener('click', () => {
            document.getElementById('dishFormTitle').textContent = 'Create New Menu Item';
            document.getElementById('dishFormId').value = '';
            dishForm.reset();
            document.getElementById('dishAvailable').checked = true;
            dishFormContainer.style.display = 'block';
            dishFormContainer.scrollIntoView({ behavior: 'smooth' });
        });
    }

    if (cancelDishBtn) {
        cancelDishBtn.addEventListener('click', () => {
            dishFormContainer.style.display = 'none';
        });
    }

    // Edit pre-fill
    window.editDish = (food) => {
        document.getElementById('dishFormTitle').textContent = 'Edit Menu Item Details';
        document.getElementById('dishFormId').value = food._id;
        document.getElementById('dishName').value = food.name;
        document.getElementById('dishPrice').value = food.price;
        document.getElementById('dishCategory').value = food.category;
        document.getElementById('dishImage').value = food.image;
        document.getElementById('dishDesc').value = food.description;
        document.getElementById('dishAvailable').checked = (food.available === true || food.available === 'true');
        
        dishFormContainer.style.display = 'block';
        dishFormContainer.scrollIntoView({ behavior: 'smooth' });
    };

    // Form submit handler
    dishForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = document.getElementById('dishFormId').value;
        const name = document.getElementById('dishName').value;
        const price = parseFloat(document.getElementById('dishPrice').value);
        const category = document.getElementById('dishCategory').value;
        const image = document.getElementById('dishImage').value;
        const description = document.getElementById('dishDesc').value;
        const available = document.getElementById('dishAvailable').checked;

        const method = id ? 'PUT' : 'POST';
        const url = id ? `api/food.php?id=${id}` : 'api/food.php';

        const saveBtn = document.getElementById('saveDishBtn');
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving Item...';

        fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, price, category, image, description, available })
        })
        .then(res => {
            if (res.ok) return res.json();
            return res.json().then(err => { throw err; });
        })
        .then(data => {
            showSuccess('Menu item saved successfully.');
            setTimeout(() => window.location.reload(), 1500);
        })
        .catch(err => {
            showError(err.message || 'Failed to save menu item details.');
            saveBtn.disabled = false;
            saveBtn.textContent = 'Save Menu Item';
        });
    });

    // Delete item handler
    window.deleteDish = (id) => {
        if (!confirm('Are you absolutely sure you want to delete this exquisite dish?')) return;

        fetch(`api/food.php?id=${id}`, { method: 'DELETE' })
        .then(res => {
            if (res.ok) return res.json();
            return res.json().then(err => { throw err; });
        })
        .then(data => {
            showSuccess('Menu item deleted successfully.');
            setTimeout(() => window.location.reload(), 1500);
        })
        .catch(err => {
            showError(err.message || 'Failed to delete menu item.');
        });
    };

    // 4. Update Reservations Bookings
    window.updateBooking = (id, field, value = '') => {
        const payload = {};
        if (field === 'status') {
            payload.status = value;
        } else if (field === 'table') {
            payload.tableNumber = document.getElementById(`assignInput-${id}`).value;
        }

        fetch(`api/booking.php?id=${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(res => {
            if (res.ok) return res.json();
            return res.json().then(err => { throw err; });
        })
        .then(data => {
            showSuccess('Table reservation updated successfully.');
            setTimeout(() => window.location.reload(), 1000);
        })
        .catch(err => {
            showError(err.message || 'Failed to update reservation details.');
        });
    };

    // 5. Update Orders statuses
    window.updateOrder = (id, field, value) => {
        const payload = {};
        if (field === 'status') {
            payload.orderStatus = value;
        } else if (field === 'payment') {
            payload.paymentStatus = value;
        }

        fetch(`api/order.php?id=${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(res => {
            if (res.ok) return res.json();
            return res.json().then(err => { throw err; });
        })
        .then(data => {
            showSuccess('Customer order details updated.');
            setTimeout(() => window.location.reload(), 1000);
        })
        .catch(err => {
            showError(err.message || 'Failed to update customer order.');
        });
    };
});
</script>

<?php require 'includes/footer.php'; ?>
