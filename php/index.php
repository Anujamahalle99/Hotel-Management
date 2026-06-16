<?php
// php/index.php
require_once 'config/db.php';

// Direct data pull in PHP for faster load
$all_foods = get_collection('food');
// Filter featured foods (items 3 to 6 as in React app: Cardamom Paneer Tikka, Rosemary Lamb Croquettes, Avocado Citrus Tartare)
$featured_dishes = array_slice($all_foods, 3, 3);

$page_title = "Culinary Artistry & Golden Luxury";
$extra_css = ["landing.css"];
require 'includes/header.php';
?>

<div class="landing-page">
    <!-- Hero Section -->
    <header class="hero-section">
        <div class="hero-bg-overlay"></div>
        <div class="hero-content fade-in">
            <span class="hero-subtitle">WELCOME TO THE GRAND STERLING</span>
            <h1 class="hero-title">Culinary Artistry <br><span>Meets Golden Luxury</span></h1>
            <p class="hero-description">
                Experience the pinnacle of gastronomic craftsmanship. Savor rare ingredients, aged steaks, and artisanal cocktails in an atmosphere designed for the discerning palate.
            </p>
            <div class="hero-buttons">
                <a href="menu.php" class="cta-btn primary-cta">
                    <i data-lucide="utensils" style="width:18px;"></i>
                    Order Food Now
                </a>
                <a href="reservation.php" class="cta-btn secondary-cta">
                    <i data-lucide="calendar" style="width:18px;"></i>
                    Book a Table
                </a>
            </div>
        </div>
        <div class="hero-scroll-indicator">
            <div class="mouse">
                <div class="wheel"></div>
            </div>
            <span>Scroll to Discover</span>
        </div>
    </header>

    <!-- Brand Story Section -->
    <section class="story-section">
        <div class="container">
            <div class="story-grid">
                <div class="story-text">
                    <span class="section-tag">OUR ORIGIN</span>
                    <h2 class="section-title">Crafting Legacies, One Dish At A Time</h2>
                    <div class="divider-gold"></div>
                    <p>
                        Founded on the principles of culinary perfection, The Grand Sterling is more than a restaurant — it is an experience. Our master chefs combine ancient French techniques with modern molecular gastronomy.
                    </p>
                    <p>
                        Every ingredient is selected with absolute precision: from Grade A5 Japanese Wagyu sourced from Miyazaki Prefecture, to organic herbs grown in our private rooftop hydroponic garden. Here, culinary art becomes a legacy.
                    </p>
                    <a href="menu.php" class="read-more-link">
                        Explore the Journey <i data-lucide="arrow-right" style="width:16px;"></i>
                    </a>
                </div>
                <div class="story-image-container">
                    <div class="story-image-border"></div>
                    <img 
                        src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80" 
                        alt="Luxury Steak Plating" 
                        class="story-image"
                    />
                </div>
            </div>
        </div>
    </section>

    <!-- Featured Dishes Section -->
    <section class="featured-section">
        <div class="container">
            <div class="text-center">
                <span class="section-tag">SIGNATURE COLLECTION</span>
                <h2 class="section-title">Chef's Masterpieces</h2>
                <div class="divider-gold center"></div>
            </div>

            <div class="dishes-grid">
                <?php if (count($featured_dishes) > 0): ?>
                    <?php foreach ($featured_dishes as $dish): ?>
                        <div class="dish-card">
                            <div class="dish-img-wrapper">
                                <img src="<?php echo htmlspecialchars($dish['image']); ?>" alt="<?php echo htmlspecialchars($dish['name']); ?>" class="dish-img">
                                <span class="dish-category-badge"><?php echo htmlspecialchars($dish['category']); ?></span>
                            </div>
                            <div class="dish-info">
                                <div class="dish-header">
                                    <h3><?php echo htmlspecialchars($dish['name']); ?></h3>
                                    <span class="dish-price">₹<?php echo number_format($dish['price'], 2); ?></span>
                                </div>
                                <p class="dish-desc"><?php echo htmlspecialchars($dish['description']); ?></p>
                                <button class="add-featured-btn" onclick="addToCart({
                                    id: '<?php echo $dish['_id']; ?>',
                                    name: '<?php echo addslashes($dish['name']); ?>',
                                    price: <?php echo $dish['price']; ?>,
                                    image: '<?php echo addslashes($dish['image']); ?>'
                                })">
                                    Order Now
                                </button>
                            </div>
                        </div>
                    <?php endforeach; ?>
                <?php else: ?>
                    <p style="text-align: center; grid-column: 1/-1; color: var(--text-secondary);">
                        Loading our finest creations...
                    </p>
                <?php endif; ?>
            </div>
        </div>
    </section>

    <!-- Testimonials Section -->
    <section class="testimonials-section">
        <div class="testimonials-bg"></div>
        <div class="container testimonial-container">
            <span class="section-tag">ACCOLADES</span>
            <h2 class="section-title">What Connoisseurs Say</h2>
            <div class="divider-gold center"></div>
            
            <div class="testimonial-slider">
                <div class="testimonial-slide active" id="testimonialSlide">
                    <div class="rating-stars" id="testimonialStars">
                        <!-- Filled dynamically -->
                    </div>
                    <p class="testimonial-quote" id="testimonialQuote">""</p>
                    <h4 class="testimonial-author" id="testimonialAuthor"></h4>
                    <span class="testimonial-role" id="testimonialRole"></span>
                </div>
            </div>
            
            <div class="testimonial-dots" id="testimonialDots">
                <!-- Rendered dynamically -->
            </div>
        </div>
    </section>

    <!-- Location and Contact Section -->
    <section class="contact-section">
        <div class="container">
            <div class="contact-grid">
                <div class="contact-details-block">
                    <span class="section-tag">FIND US</span>
                    <h2 class="section-title">We Await Your Visit</h2>
                    <div class="divider-gold"></div>
                    
                    <div class="contact-info-list">
                        <div class="info-item">
                            <i data-lucide="map-pin" class="gold-icon" style="width:24px; height:24px;"></i>
                            <div>
                                <h5>Location</h5>
                                <p>100 Golden Crest Plaza, Midtown Manhattan, New York, NY 10001</p>
                            </div>
                        </div>
                        <div class="info-item">
                            <i data-lucide="phone" class="gold-icon" style="width:24px; height:24px;"></i>
                            <div>
                                <h5>Concierge</h5>
                                <p>+1 (555) 019-2834</p>
                            </div>
                        </div>
                        <div class="info-item">
                            <i data-lucide="mail" class="gold-icon" style="width:24px; height:24px;"></i>
                            <div>
                                <h5>E-Concierge</h5>
                                <p>reservations@grandsterling.com</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Google Map Iframe Container -->
                <div class="map-mock-container">
                    <div class="map-glow-border"></div>
                    <iframe 
                        title="The Grand Sterling Location"
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.6175402636592!2d-73.98685838459392!3d40.748440479328224!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1623714245647!5m2!1sen!2sus"
                        width="100%" 
                        height="100%" 
                        style="border: 0; filter: invert(90%) hue-rotate(180deg) grayscale(80%) contrast(120%);" 
                        allowfullscreen="" 
                        loading="lazy"
                    ></iframe>
                </div>
            </div>
        </div>
    </section>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    // Testimonials slider data
    const testimonials = [
        {
            quote: "The A5 Wagyu Ribeye is a revelation. The golden crust combined with the rich marbling melt in your mouth. An absolute masterclass in luxury dining.",
            author: "Chef Pierre L'Orange",
            role: "Michelin Guide Reviewer"
        },
        {
            quote: "An atmosphere of unmatched elegance. The dark obsidian and metallic gold design makes you feel like royalty before you even take your first bite.",
            author: "Clara Vance",
            role: "Food & Wine Magazine"
        },
        {
            quote: "The booking process was seamless, and the table side service with the Smoked Oak Old Fashioned was spectacular. A must-visit luxury destination.",
            author: "Marcus Sterling",
            role: "Gourmet Critic"
        }
    ];

    let current = 0;
    const quoteEl = document.getElementById('testimonialQuote');
    const authorEl = document.getElementById('testimonialAuthor');
    const roleEl = document.getElementById('testimonialRole');
    const starsEl = document.getElementById('testimonialStars');
    const dotsEl = document.getElementById('testimonialDots');

    function updateTestimonial(idx) {
        current = idx;
        const t = testimonials[current];
        
        quoteEl.style.opacity = 0;
        setTimeout(() => {
            quoteEl.textContent = `"${t.quote}"`;
            authorEl.textContent = t.author;
            roleEl.textContent = t.role;
            
            // Render 5 stars
            starsEl.innerHTML = '';
            for(let i=0; i<5; i++) {
                const star = document.createElement('i');
                star.setAttribute('data-lucide', 'star');
                star.style.width = '18px';
                star.style.fill = 'var(--gold-primary)';
                star.style.color = 'var(--gold-primary)';
                starsEl.appendChild(star);
            }
            if (typeof lucide !== 'undefined') lucide.createIcons();
            
            quoteEl.style.opacity = 1;
        }, 200);

        // Update dot states
        const dots = dotsEl.querySelectorAll('.dot-btn');
        dots.forEach((dot, index) => {
            if (index === idx) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    // Build dots
    testimonials.forEach((_, idx) => {
        const btn = document.createElement('button');
        btn.className = `dot-btn ${idx === 0 ? 'active' : ''}`;
        btn.setAttribute('aria-label', `Testimonial slide ${idx + 1}`);
        btn.addEventListener('click', () => updateTestimonial(idx));
        dotsEl.appendChild(btn);
    });

    // Initial run
    updateTestimonial(0);

    // Auto rotate
    setInterval(() => {
        const next = (current + 1) % testimonials.length;
        updateTestimonial(next);
    }, 6000);
});
</script>

<?php require 'includes/footer.php'; ?>
