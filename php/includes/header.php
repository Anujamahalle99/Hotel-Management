<?php
// php/includes/header.php
require_once __DIR__ . '/../config/db.php';
$current_page = basename($_SERVER['PHP_SELF']);
$logged_user = get_logged_in_user();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo isset($page_title) ? $page_title . " | The Grand Sterling" : "The Grand Sterling | Luxury Dining & Hotel"; ?></title>
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
    <!-- Main Style -->
    <link rel="stylesheet" href="assets/css/style.css">
    <?php if (isset($extra_css)): foreach ($extra_css as $css): ?>
        <link rel="stylesheet" href="assets/css/<?php echo $css; ?>">
    <?php endforeach; endif; ?>
</head>
<body>

<nav class="navbar" id="navbar">
    <div class="navbar-container">
        <a href="index.php" class="navbar-logo">
            THE GRAND STERLING
            <span>HOTEL & RESTAURANT</span>
        </a>

        <div class="navbar-menu">
            <a href="index.php" class="nav-link <?php echo $current_page == 'index.php' ? 'active' : ''; ?>">Home</a>
            <a href="menu.php" class="nav-link <?php echo $current_page == 'menu.php' ? 'active' : ''; ?>">Menu</a>
            <a href="reservation.php" class="nav-link <?php echo $current_page == 'reservation.php' ? 'active' : ''; ?>">Book Table</a>
            <?php if (is_admin()): ?>
                <a href="admin_dashboard.php" class="admin-link">Admin Panel</a>
            <?php endif; ?>
        </div>

        <div class="navbar-actions">
            <!-- Shopping Cart Trigger -->
            <button class="cart-trigger" id="cartTriggerBtn">
                <i data-lucide="shopping-cart"></i>
                <span class="cart-badge" id="cartBadgeCount" style="display: none;">0</span>
            </button>

            <!-- User Menu -->
            <div class="user-menu-wrapper">
                <?php if ($logged_user): ?>
                    <a href="profile.php" class="profile-btn <?php echo $current_page == 'profile.php' ? 'active' : ''; ?>">
                        <i data-lucide="user"></i>
                        <span class="user-name-label"><?php echo htmlspecialchars(explode(' ', $logged_user['name'])[0]); ?></span>
                    </a>
                    <button class="logout-btn" id="logoutBtn" title="Logout">
                        <i data-lucide="log-out"></i>
                    </button>
                <?php else: ?>
                    <a href="login.php" class="login-btn-header">
                        <i data-lucide="log-in" style="vertical-align: middle; margin-right: 5px;"></i>Login
                    </a>
                <?php endif; ?>
            </div>

            <!-- Mobile Menu Toggle -->
            <button class="mobile-toggle" id="mobileMenuToggle">
                <i data-lucide="menu" id="mobileMenuIcon"></i>
            </button>
        </div>
    </div>

    <!-- Mobile Drawer -->
    <div class="mobile-drawer" id="mobileDrawer">
        <div class="mobile-links">
            <a href="index.php">Home</a>
            <a href="menu.php">Menu</a>
            <a href="reservation.php">Book Table</a>
            <?php if ($logged_user): ?>
                <a href="profile.php">My Profile</a>
                <?php if (is_admin()): ?>
                    <a href="admin_dashboard.php" class="mobile-admin-link">Admin Panel</a>
                <?php endif; ?>
                <button class="mobile-logout-btn" id="mobileLogoutBtn">
                    <i data-lucide="log-out" style="width:16px;"></i> Logout
                </button>
            <?php else: ?>
                <a href="login.php">Login / Register</a>
            <?php endif; ?>
        </div>
    </div>
</nav>

<!-- JavaScript-controlled Cart Drawer Container (Rendered dynamically) -->
<div id="cartDrawerOverlay" class="cart-overlay"></div>
<div id="cartDrawer" class="cart-drawer-container">
    <div class="cart-drawer-header">
        <h3>YOUR CART</h3>
        <button id="closeCartBtn" class="close-cart-btn"><i data-lucide="x"></i></button>
    </div>
    <div class="cart-drawer-body" id="cartItemsContainer">
        <!-- Rendered by JS -->
    </div>
    <div class="cart-drawer-footer">
        <div class="cart-total-row">
            <span>Subtotal</span>
            <span id="cartSubtotalVal">₹0.00</span>
        </div>
        <button id="checkoutCartBtn" class="checkout-cart-btn">PROCEED TO CHECKOUT</button>
    </div>
</div>
