<?php
// php/register.php
require_once 'config/db.php';
if (is_logged_in()) {
    header('Location: index.php');
    exit;
}

$page_title = "Register";
$extra_css = ["login.css"];
require 'includes/header.php';
?>

<div class="login-page">
    <div class="login-card fade-in" style="max-width: 500px; padding: 35px 45px;">
        <div class="login-brand">
            <h2>THE GRAND STERLING</h2>
            <span>HOTEL & RESTAURANT</span>
        </div>
        
        <h3>Create Account</h3>
        <p class="login-subtitle">Join us for a bespoke luxury dining experience</p>
        
        <form class="login-form" id="registerForm">
            <div class="form-group">
                <label for="name">Full Name</label>
                <input type="text" id="name" required placeholder="Alexander Sterling">
            </div>

            <div class="form-group">
                <label for="email">Email Address</label>
                <input type="email" id="email" required placeholder="email@luxury.com">
            </div>

            <div class="form-group text-grid" style="display: grid; grid-template-columns: 1fr; gap: 0px;">
                <div class="form-group" style="margin-bottom: 15px;">
                    <label for="phone">Phone Number</label>
                    <input type="tel" id="phone" placeholder="+1 (555) 019-2834">
                </div>
            </div>

            <div class="form-group">
                <label for="address">Delivery / Billing Address</label>
                <input type="text" id="address" placeholder="100 Golden Crest Plaza, Suite 900">
            </div>
            
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" required placeholder="••••••••">
            </div>
            
            <div id="registerErrorMsg" style="color: var(--status-failed); font-size: 13px; margin-bottom: 15px; display: none;"></div>
            
            <button type="submit" class="login-submit-btn">REGISTER</button>
        </form>
        
        <div class="login-footer">
            Already have an account? <a href="login.php">Sign In</a>
        </div>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    const registerErrorMsg = document.getElementById('registerErrorMsg');

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            registerErrorMsg.style.display = 'none';

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            const address = document.getElementById('address').value;
            const password = document.getElementById('password').value;

            fetch('api/auth.php?action=register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, phone, address, password })
            })
            .then(res => {
                if (res.ok) return res.json();
                return res.json().then(err => { throw err; });
            })
            .then(data => {
                if (data.success) {
                    window.location.href = 'profile.php';
                }
            })
            .catch(err => {
                registerErrorMsg.textContent = err.message || 'Registration failed. Please try again.';
                registerErrorMsg.style.display = 'block';
            });
        });
    }
});
</script>

<?php require 'includes/footer.php'; ?>
