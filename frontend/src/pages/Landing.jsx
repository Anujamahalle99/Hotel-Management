import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Calendar, Utensils, Star, MapPin, Phone, Clock, Mail } from 'lucide-react';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();
  const [featuredDishes, setFeaturedDishes] = useState([]);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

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

  useEffect(() => {
    // Fetch top 3 menu items from backend API
    const fetchFeatured = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/food');
        if (res.ok) {
          const data = await res.json();
          // Filter out top 3 items
          setFeaturedDishes(data.slice(3, 6)); // Choose wagyu, lobster, saffron risotto
        }
      } catch (err) {
        console.error('Error fetching featured foods:', err);
      }
    };
    fetchFeatured();
  }, []);

  // Auto slide testimonials
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-bg-overlay" />
        <div className="hero-content fade-in">
          <span className="hero-subtitle">WELCOME TO THE GRAND STERLING</span>
          <h1 className="hero-title">Culinary Artistry <br /><span>Meets Golden Luxury</span></h1>
          <p className="hero-description">
            Experience the pinnacle of gastronomic craftsmanship. Savor rare ingredients, aged steaks, and artisanal cocktails in an atmosphere designed for the discerning palate.
          </p>
          <div className="hero-buttons">
            <button className="cta-btn primary-cta" onClick={() => navigate('/menu')}>
              <Utensils size={18} />
              Order Food Now
            </button>
            <button className="cta-btn secondary-cta" onClick={() => navigate('/book')}>
              <Calendar size={18} />
              Book a Table
            </button>
          </div>
        </div>
        <div className="hero-scroll-indicator">
          <div className="mouse">
            <div className="wheel"></div>
          </div>
          <span>Scroll to Discover</span>
        </div>
      </header>

      {/* Brand Story Section */}
      <section className="story-section">
        <div className="container">
          <div className="story-grid">
            <div className="story-text">
              <span className="section-tag">OUR ORIGIN</span>
              <h2 className="section-title">Crafting Legacies, One Dish At A Time</h2>
              <div className="divider-gold" />
              <p>
                Founded on the principles of culinary perfection, The Grand Sterling is more than a restaurant — it is an experience. Our master chefs combine ancient French techniques with modern molecular gastronomy.
              </p>
              <p>
                Every ingredient is selected with absolute precision: from Grade A5 Japanese Wagyu sourced from Miyazaki Prefecture, to organic herbs grown in our private rooftop hydroponic garden. Here, culinary art becomes a legacy.
              </p>
              <Link to="/menu" className="read-more-link">
                Explore the Journey <ArrowRight size={16} />
              </Link>
            </div>
            <div className="story-image-container">
              <div className="story-image-border" />
              <img 
                src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80" 
                alt="Luxury Steak Plating" 
                className="story-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Dishes Section */}
      <section className="featured-section">
        <div className="container">
          <div className="text-center">
            <span className="section-tag">SIGNATURE COLLECTION</span>
            <h2 className="section-title">Chef's Masterpieces</h2>
            <div className="divider-gold center" />
          </div>

          <div className="dishes-grid">
            {featuredDishes.length > 0 ? (
              featuredDishes.map((dish) => (
                <div key={dish._id || dish.id} className="dish-card">
                  <div className="dish-img-wrapper">
                    <img src={dish.image} alt={dish.name} className="dish-img" />
                    <span className="dish-category-badge">{dish.category}</span>
                  </div>
                  <div className="dish-info">
                    <div className="dish-header">
                      <h3>{dish.name}</h3>
                      <span className="dish-price">₹{Number(dish.price).toFixed(2)}</span>
                    </div>
                    <p className="dish-desc">{dish.description}</p>
                    <button className="add-featured-btn" onClick={() => navigate('/menu')}>
                      Order Now
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ textAlign: 'center', gridColumn: '1/-1', color: 'var(--text-secondary)' }}>
                Loading our finest creations...
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <div className="testimonials-bg" />
        <div className="container testimonial-container">
          <span className="section-tag">ACCOLADES</span>
          <h2 className="section-title">What Connoisseurs Say</h2>
          <div className="divider-gold center" />
          
          <div className="testimonial-slider">
            <div className="testimonial-slide active">
              <div className="rating-stars">
                {[...Array(5)].map((_, i) => <Star key={i} size={18} fill="var(--gold-primary)" color="var(--gold-primary)" />)}
              </div>
              <p className="testimonial-quote">"{testimonials[currentTestimonial].quote}"</p>
              <h4 className="testimonial-author">{testimonials[currentTestimonial].author}</h4>
              <span className="testimonial-role">{testimonials[currentTestimonial].role}</span>
            </div>
          </div>
          
          <div className="testimonial-dots">
            {testimonials.map((_, index) => (
              <button
                key={index}
                className={`dot-btn ${index === currentTestimonial ? 'active' : ''}`}
                onClick={() => setCurrentTestimonial(index)}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Location and Contact section */}
      <section className="contact-section">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-details-block">
              <span className="section-tag">FIND US</span>
              <h2 className="section-title">We Await Your Visit</h2>
              <div className="divider-gold" />
              
              <div className="contact-info-list">
                <div className="info-item">
                  <MapPin className="gold-icon" size={24} />
                  <div>
                    <h5>Location</h5>
                    <p>100 Golden Crest Plaza, Midtown Manhattan, New York, NY 10001</p>
                  </div>
                </div>
                <div className="info-item">
                  <Phone className="gold-icon" size={24} />
                  <div>
                    <h5>Concierge</h5>
                    <p>+1 (555) 019-2834</p>
                  </div>
                </div>
                <div className="info-item">
                  <Mail className="gold-icon" size={24} />
                  <div>
                    <h5>E-Concierge</h5>
                    <p>reservations@grandsterling.com</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Google Map Mock Layout */}
            <div className="map-mock-container">
              <div className="map-glow-border" />
              {/* Using a beautifully designed dark themed Google Map iframe mapping to Midtown Manhattan */}
              <iframe 
                title="The Grand Sterling Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.6175402636592!2d-73.98685838459392!3d40.748440479328224!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1623714245647!5m2!1sen!2sus"
                width="100%" 
                height="100%" 
                style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) grayscale(80%) contrast(120%)' }} 
                allowFullScreen="" 
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
