import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, User, LogOut, Menu, X, Calendar, Shield } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import './Navbar.css';

const Navbar = ({ onCartToggle }) => {
  const { user, logout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          THE GRAND STERLING
          <span>FINE DINING & LOUNGE</span>
        </Link>

        {/* Desktop Menu */}
        <div className="navbar-menu">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
          <Link to="/menu" className={`nav-link ${isActive('/menu') ? 'active' : ''}`}>Menu</Link>
          <Link to="/book" className={`nav-link ${isActive('/book') ? 'active' : ''}`}>Book a Table</Link>
          {user ? (
            <>
              <Link to="/profile" className={`nav-link ${isActive('/profile') ? 'active' : ''}`}>Dashboard</Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="admin-link">
                  <Shield size={16} style={{ marginRight: '4px' }} />
                  Admin
                </Link>
              )}
            </>
          ) : (
            <Link to="/login" className={`nav-link ${isActive('/login') ? 'active' : ''}`}>Login</Link>
          )}
        </div>

        {/* Action Icons */}
        <div className="navbar-actions">
          <button className="cart-trigger" onClick={onCartToggle} aria-label="Open Cart">
            <ShoppingBag size={22} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
          
          {user ? (
            <div className="user-menu-wrapper">
              <Link to="/profile" className="profile-btn" title="View Profile">
                <User size={22} />
                <span className="user-name-label">{user.name.split(' ')[0]}</span>
              </Link>
              <button onClick={handleLogout} className="logout-btn" title="Logout">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="login-btn-header" title="Sign In">
              <User size={22} />
            </Link>
          )}

          <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <div className="mobile-links">
          <Link to="/">Home</Link>
          <Link to="/menu">Menu</Link>
          <Link to="/book">Book a Table</Link>
          {user ? (
            <>
              <Link to="/profile">Dashboard</Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="mobile-admin-link">
                  <Shield size={18} /> Admin Dashboard
                </Link>
              )}
              <button onClick={handleLogout} className="mobile-logout-btn">
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <Link to="/login">Login / Register</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
