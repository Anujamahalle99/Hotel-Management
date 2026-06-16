import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Login.css'; // Reuse login styling

const Register = () => {
  const { register, user } = useContext(AuthContext);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from || '/profile';

  useEffect(() => {
    if (user) {
      navigate(redirectPath);
    }
  }, [user, navigate, redirectPath]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      await register(name, email, password, phone, address);
      navigate(redirectPath);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Registration failed. Try a different email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page fade-in">
      <div className="login-card" style={{ maxWidth: '550px' }}>
        <div className="login-brand">
          <h2>THE GRAND STERLING</h2>
          <span>FINE DINING & LOUNGE</span>
        </div>
        <div className="divider-gold center" />
        
        <h3>Create Luxury Profile</h3>
        <p className="login-subtitle">Become a member to access table booking calendars and online order tracking.</p>

        {errorMsg && <div className="error-banner">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Victoria Vance"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group-row">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                required
                placeholder="name@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <input
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Street Address (For Deliveries)</label>
            <input
              type="text"
              placeholder="Apartment, Suite, Street name"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Security Password</label>
            <input
              type="password"
              required
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="login-submit-btn" disabled={submitting}>
            {submitting ? 'Creating Profile...' : 'Sign Up'}
          </button>
        </form>

        <div className="login-footer">
          <p>Already have a profile? <Link to="/login" state={{ from: redirectPath }}>Sign In</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
