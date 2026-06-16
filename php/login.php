<?php
// php/login.php
require_once 'config/db.php';
if (is_logged_in()) {
    header('Location: index.php');
    exit;
}

$page_title = "Login";
$extra_css = ["login.css"];
require 'includes/header.php';
?>

<div class="login-page">
    <div class="login-card fade-in">
        <div class="login-brand">
            <h2>THE GRAND STERLING</h2>
            <span>HOTEL & RESTAURANT</span>
        </div>
        
        <h3>Welcome Back</h3>
        <p class="login-subtitle">Sign in to manage your bookings and orders</p>
        
        <form class="login-form" id="loginForm">
            <div class="form-group">
                <label for="email">Email Address</label>
                <input type="email" id="email" required placeholder="email@luxury.com">
            </div>
            
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" required placeholder="••••••••">
            </div>
            
            <div id="loginErrorMsg" style="color: var(--status-failed); font-size: 13px; margin-bottom: 15px; display: none;"></div>
            
            <button type="submit" class="login-submit-btn">SIGN IN</button>
        </form>
        
        <div class="login-footer">
            Don't have an account? <a href="register.php">Create Account</a>
        </div>

        <div class="demo-credentials-box">
            <h5>Demo Credentials</h5>
            <p><strong>Admin:</strong> <code>admin@luxury.com</code> / <code>admin123</code></p>
            <p><strong>Guest:</strong> <code>guest@luxury.com</code> / <code>guest123</code></p>
        </div>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const loginErrorMsg = document.getElementById('loginErrorMsg');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            loginErrorMsg.style.display = 'none';

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            fetch('api/auth.php?action=login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            })
            .then(res => {
                if (res.ok) return res.json();
                return res.json().then(err => { throw err; });
            })
            .then(data => {
                if (data.success) {
                    window.location.href = data.user.role === 'admin' ? 'admin_dashboard.php' : 'profile.php';
                }
            })
            .catch(err => {
                loginErrorMsg.textContent = err.message || 'Login failed. Please check your credentials.';
                loginErrorMsg.style.display = 'block';
            });
        });
    }
});
</script>

<?php require 'includes/footer.php'; ?>
