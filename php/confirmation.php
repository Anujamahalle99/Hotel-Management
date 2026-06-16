<?php
// php/confirmation.php
require_once 'config/db.php';
require_login();

$order_id = isset($_GET['id']) ? trim($_GET['id']) : '';

$order = null;
if (!empty($order_id)) {
    $orders = get_collection('orders');
    foreach ($orders as $o) {
        if ($o['_id'] === $order_id) {
            $order = $o;
            break;
        }
    }
}

// Redirect or show error if order not found
if (!$order) {
    $page_title = "Order Not Found";
    $extra_css = ["confirmation.css"];
    require 'includes/header.php';
    ?>
    <div class="track-error-container fade-in">
        <i data-lucide="alert-triangle" style="width: 48px; height: 48px; color: var(--status-failed);"></i>
        <h2>Order Not Found</h2>
        <p>We couldn't retrieve details for the requested transaction ID.</p>
        <a href="menu.php" class="go-back-menu-btn">Back to Menu</a>
    </div>
    <?php
    require 'includes/footer.php';
    exit;
}

$page_title = "Order Confirmed " . htmlspecialchars($order['trackingNumber']);
$extra_css = ["confirmation.css"];
require 'includes/header.php';

// Timeline calculations based on orderStatus: 'Placed', 'Preparing', 'Out for Delivery', 'Delivered'
$status = isset($order['orderStatus']) ? $order['orderStatus'] : 'Placed';
$steps = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'];
$currentIndex = array_search($status, $steps);
if ($currentIndex === false) $currentIndex = 0;

$subtotal = 0;
foreach ($order['items'] as $item) {
    $subtotal += floatval($item['price']) * intval($item['quantity']);
}
$tax = $subtotal * 0.05;
$delivery = 150.00;
$grandTotal = $order['totalAmount'];
?>

<div class="confirmation-page">
    <div class="confirmation-wrapper">
        
        <!-- Header receipt card -->
        <div class="receipt-header-card fade-in">
            <div class="celebration-badge">
                <i data-lucide="check" style="width: 28px; height: 28px;"></i>
            </div>
            <h2>Order Placed Successfully</h2>
            <p>Thank you for choosing The Grand Sterling, <?php echo htmlspecialchars($order['userName']); ?>.</p>
            <p style="color: var(--gold-primary); font-weight:600;">Tracking ID: <?php echo htmlspecialchars($order['trackingNumber']); ?></p>
            <span class="order-date-label">Placed on <?php echo date('F j, Y, g:i A', strtotime($order['date'])); ?></span>
        </div>

        <!-- Tracker timeline card -->
        <div class="tracker-timeline-card fade-in">
            <h3 style="font-family: var(--font-title); font-size:22px; color:var(--text-primary); text-align:center;">Real-Time Concierge Tracking</h3>
            <div class="divider-gold center"></div>
            
            <div class="timeline-progress-bar-wrapper">
                <div class="progress-bg-line">
                    <div class="progress-fill-line" style="width: <?php echo ($currentIndex / 3) * 100; ?>%;"></div>
                </div>
                
                <div class="timeline-steps">
                    <?php foreach ($steps as $index => $stepName): 
                        $class = '';
                        if ($index < $currentIndex) {
                            $class = 'completed';
                        } elseif ($index === $currentIndex) {
                            $class = 'active';
                        }
                        
                        $stepIcon = 'package';
                        if ($stepName === 'Preparing') $stepIcon = 'chef-hat';
                        if ($stepName === 'Out for Delivery') $stepIcon = 'truck';
                        if ($stepName === 'Delivered') $stepIcon = 'glass-water';
                    ?>
                        <div class="timeline-step-node <?php echo $class; ?>">
                            <div class="step-circle">
                                <i data-lucide="<?php echo $stepIcon; ?>" style="width: 18px; height: 18px;"></i>
                            </div>
                            <span class="step-name"><?php echo $stepName; ?></span>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>

            <div class="tracker-status-description">
                <?php if ($status === 'Placed'): ?>
                    <p>Your culinary request has been received by our staff and is pending culinary slot allocation.</p>
                <?php elseif ($status === 'Preparing'): ?>
                    <p>Our Master Chef is currently preparing and dressing your luxury platter with artisanal precision.</p>
                <?php elseif ($status === 'Out for Delivery'): ?>
                    <p>Your hot delicacies are out for delivery in our temperature-regulated luxury carrier.</p>
                <?php elseif ($status === 'Delivered'): ?>
                    <p class="success-txt">Delivered. Bon appétit! We hope to serve you again soon.</p>
                <?php endif; ?>
            </div>
        </div>

        <!-- Receipt Card -->
        <div class="order-receipt-card fade-in">
            <h4>Bespoke Order Receipt</h4>
            
            <div class="receipt-address-details">
                <p><strong>Deliver To:</strong></p>
                <p><?php echo htmlspecialchars($order['shippingAddress']); ?></p>
                <p style="margin-top: 10px;"><strong>Payment Mode:</strong> <?php echo htmlspecialchars($order['paymentMethod']); ?> (Status: <?php echo htmlspecialchars($order['paymentStatus']); ?>)</p>
            </div>

            <div class="receipt-items-table">
                <?php foreach ($order['items'] as $item): ?>
                    <div class="receipt-item-row">
                        <span class="item-name-qty"><?php echo htmlspecialchars($item['name']); ?> <strong>x<?php echo htmlspecialchars($item['quantity']); ?></strong></span>
                        <span class="item-total-cost">₹<?php echo number_format(floatval($item['price']) * intval($item['quantity']), 2); ?></span>
                    </div>
                <?php endforeach; ?>
            </div>

            <div class="receipt-summary-footer">
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>₹<?php echo number_format($subtotal, 2); ?></span>
                </div>
                <div class="summary-row">
                    <span>Luxury Surcharge (5%)</span>
                    <span>₹<?php echo number_format($tax, 2); ?></span>
                </div>
                <div class="summary-row">
                    <span>Delivery Courier Fee</span>
                    <span>₹<?php echo number_format($delivery, 2); ?></span>
                </div>
                <div class="summary-row total-amount-row">
                    <strong style="color: var(--text-primary);">Total Paid / Due</strong>
                    <strong style="color: var(--gold-primary); font-size:18px;">₹<?php echo number_format($grandTotal, 2); ?></strong>
                </div>
            </div>
        </div>

        <!-- Actions -->
        <div class="confirmation-page-actions fade-in">
            <a href="profile.php" class="my-account-btn">View Order History</a>
            <a href="menu.php" class="continue-ordering-btn">
                <i data-lucide="arrow-left" style="width:16px;"></i> Order More Food
            </a>
        </div>
    </div>
</div>

<?php require 'includes/footer.php'; ?>
