import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const { login, user } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already logged in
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
      await login(email, password);
      navigate(redirectPath);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page fade-in">
      <div className="login-card">
        <div className="login-brand">
          <h2>THE GRAND STERLING</h2>
          <span>FINE DINING & LOUNGE</span>
        </div>
        <div className="divider-gold center" />
        
        <h3>Guest Authentication</h3>
        <p className="login-subtitle">Sign in to book tables, order delicacies, and track deliveries.</p>

        {errorMsg && <div className="error-banner">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              required
              placeholder="concierge@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Security Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="login-submit-btn" disabled={submitting}>
            {submitting ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          <p>New to The Sterling? <Link to="/register" state={{ from: redirectPath }}>Create a Luxury Profile</Link></p>
          <div className="demo-credentials-box">
            <h5>Demo Credentials</h5>
            <p>Admin: <code>admin@luxury.com</code> / <code>admin123</code></p>
            <p>Guest: <code>guest@luxury.com</code> / <code>guest123</code></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
