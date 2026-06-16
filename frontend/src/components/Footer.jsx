import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, Mail, Clock, Shield } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-container">
          {/* Brand Info */}
          <div className="footer-brand">
            <h3>THE GRAND STERLING</h3>
            <p className="footer-tagline">Fine Dining & Luxury Lounge</p>
            <p className="footer-desc">
              Indulge in a premium gastronomic journey where culinary craftsmanship meets golden hospitality. Experience the pinnacle of luxury dining.
            </p>
          </div>

          {/* Opening Hours */}
          <div className="footer-hours">
            <h4>Hours of Service</h4>
            <ul>
              <li>
                <Clock size={14} className="gold-icon" />
                <div>
                  <span>Monday - Thursday</span>
                  <p>12:00 PM - 11:00 PM</p>
                </div>
              </li>
              <li>
                <Clock size={14} className="gold-icon" />
                <div>
                  <span>Friday - Saturday</span>
                  <p>12:00 PM - 01:00 AM</p>
                </div>
              </li>
              <li>
                <Clock size={14} className="gold-icon" />
                <div>
                  <span>Sunday Brunch</span>
                  <p>11:00 AM - 10:00 PM</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="footer-links">
            <h4>Navigation</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/menu">Our Menu</Link></li>
              <li><Link to="/book">Book a Table</Link></li>
              <li><Link to="/login">Account Access</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="footer-contact">
            <h4>Reservations & Inquiries</h4>
            <ul>
              <li>
                <MapPin size={16} className="gold-icon" />
                <span>100 Golden Crest Plaza, New York, NY 10001</span>
              </li>
              <li>
                <Phone size={16} className="gold-icon" />
                <span>+1 (555) 019-2834</span>
              </li>
              <li>
                <Mail size={16} className="gold-icon" />
                <span>concierge@grandsterling.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-container">
          <p>&copy; {new Date().getFullYear()} The Grand Sterling. All Rights Reserved.</p>
          <div className="footer-legal">
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
