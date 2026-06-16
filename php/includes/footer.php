<?php
// php/includes/footer.php
?>
<footer class="footer">
    <div class="footer-top">
        <div class="footer-container">
            <div class="footer-brand">
                <h3>THE GRAND STERLING</h3>
                <div class="footer-tagline">HOTEL & RESTAURANT</div>
                <p class="footer-desc">
                    Experience the pinnacle of gastronomic craftsmanship. Savor rare ingredients, aged steaks, and artisanal cocktails in an atmosphere designed for the discerning palate.
                </p>
            </div>
            
            <div class="footer-hours">
                <h4>Opening Hours</h4>
                <ul>
                    <li>
                        <i data-lucide="clock" class="gold-icon" style="width:16px;"></i>
                        <div>
                            <span>Dinner Service</span>
                            <p>Daily: 5:00 PM - 11:00 PM</p>
                        </div>
                    </li>
                    <li>
                        <i data-lucide="clock" class="gold-icon" style="width:16px;"></i>
                        <div>
                            <span>Bar & Lounge</span>
                            <p>Fri - Sun: 4:00 PM - 1:00 AM</p>
                        </div>
                    </li>
                </ul>
            </div>

            <div class="footer-links">
                <h4>Navigation</h4>
                <ul>
                    <li><a href="index.php">Home</a></li>
                    <li><a href="menu.php">Our Menu</a></li>
                    <li><a href="reservation.php">Book Table</a></li>
                    <li><a href="profile.php">My Profile</a></li>
                </ul>
            </div>

            <div class="footer-contact">
                <h4>Concierge</h4>
                <ul>
                    <li>
                        <i data-lucide="map-pin" class="gold-icon" style="width:18px;"></i>
                        <p>100 Golden Crest Plaza, Midtown Manhattan, New York, NY 10001</p>
                    </li>
                    <li>
                        <i data-lucide="phone" class="gold-icon" style="width:18px;"></i>
                        <p>+1 (555) 019-2834</p>
                    </li>
                    <li>
                        <i data-lucide="mail" class="gold-icon" style="width:18px;"></i>
                        <p>reservations@grandsterling.com</p>
                    </li>
                </ul>
            </div>
        </div>
    </div>

    <div class="footer-bottom">
        <div class="footer-bottom-container">
            <p>&copy; <?php echo date('Y'); ?> The Grand Sterling. All rights reserved.</p>
            <div class="footer-legal">
                <a href="#">Privacy Policy</a>
                <a href="#">Terms of Service</a>
            </div>
        </div>
    </div>
</footer>

<!-- Lucide Icons CDN -->
<script src="https://unpkg.com/lucide@latest"></script>
<!-- Global App JS (handles cart drawer, authentication, session sync) -->
<script src="assets/js/main.js"></script>
<?php if (isset($extra_js)): foreach ($extra_js as $js): ?>
    <script src="assets/js/<?php echo $js; ?>"></script>
<?php endforeach; endif; ?>
</body>
</html>
