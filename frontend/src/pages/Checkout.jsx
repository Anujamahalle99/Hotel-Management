import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Check, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext, API_BASE_URL } from '../context/AuthContext';
import './Checkout.css';

const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useContext(CartContext);
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  // Order Details State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Card');

  // Credit Card Form State
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // UPI Form State
  const [upiId, setUpiId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/menu');
    }
  }, [cartItems, navigate]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
      setAddress(user.address || '');
    }
  }, [user]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }

    if (!address || !phone || !city || !zip) {
      setErrorMsg('Please complete all delivery address fields.');
      return;
    }

    if (paymentMethod === 'Card' && (!cardNumber || !cardHolder || !cardExpiry || !cardCvv)) {
      setErrorMsg('Please enter valid credit card details.');
      return;
    }

    if (paymentMethod === 'UPI' && !upiId) {
      setErrorMsg('Please enter your UPI ID.');
      return;
    }

    try {
      setSubmitting(true);

      const items = cartItems.map(item => ({
        foodId: item._id || item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }));

      const shippingAddress = {
        name,
        phone,
        address,
        city,
        zip
      };

      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items,
          shippingAddress,
          paymentMethod,
          totalAmount: cartTotal + 5.00 // Subtotal + $5 Delivery fee
        })
      });

      const data = await res.json();

      if (res.ok) {
        clearCart();
        // Redirect to order confirmation and tracking screen
        navigate(`/confirmation/${data._id || data.id}`);
      } else {
        setErrorMsg(data.message || 'Failed to place order.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Connection error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout-page">
      <div className="menu-banner checkout-banner">
        <div className="banner-overlay" />
        <div className="banner-content">
          <span className="banner-tag">SECURE CHECKOUT</span>
          <h2>Gourmet Checkout</h2>
          <p>Review your order selection and complete the payment</p>
        </div>
      </div>

      <div className="checkout-container">
        <form onSubmit={handlePlaceOrder} className="checkout-grid">
          {/* Left: Billing / Shipping Info & Payment */}
          <div className="checkout-left-form">
            <div className="checkout-form-section">
              <h3>1. Delivery Address</h3>
              <div className="divider-gold" />
              
              <div className="form-group">
                <label>Receiver's Name</label>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group-row">
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    required
                    placeholder="New York"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Street Address</label>
                  <input
                    type="text"
                    required
                    placeholder="Apartment, Suite, Street name"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>ZIP / Postal Code</label>
                  <input
                    type="text"
                    required
                    placeholder="10001"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="checkout-form-section" style={{ marginTop: '30px' }}>
              <h3>2. Payment Method</h3>
              <div className="divider-gold" />

              <div className="payment-options">
                <button
                  type="button"
                  className={`payment-option-card ${paymentMethod === 'Card' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('Card')}
                >
                  <CreditCard size={20} />
                  <span>Card</span>
                </button>
                <button
                  type="button"
                  className={`payment-option-card ${paymentMethod === 'UPI' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('UPI')}
                >
                  <ShoppingBag size={20} />
                  <span>UPI Payment</span>
                </button>
                <button
                  type="button"
                  className={`payment-option-card ${paymentMethod === 'COD' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('COD')}
                >
                  <Check size={20} />
                  <span>COD</span>
                </button>
              </div>

              {/* Dynamic Payment Details */}
              {paymentMethod === 'Card' && (
                <div className="card-input-form fade-in">
                  <div className="form-group">
                    <label>Card Number</label>
                    <input
                      type="text"
                      placeholder="XXXX XXXX XXXX XXXX"
                      maxLength="19"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Card Holder Name</label>
                    <input
                      type="text"
                      placeholder="e.g. ALEXANDER STERLING"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    />
                  </div>
                  <div className="form-group-row">
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        maxLength="5"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input
                        type="password"
                        placeholder="***"
                        maxLength="3"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'UPI' && (
                <div className="upi-input-form fade-in">
                  <div className="upi-qr-section">
                    {/* Visual QR mock */}
                    <div className="upi-qr-placeholder">
                      <img 
                        src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=grandsterling@bank%26pn=The%20Grand%20Sterling%26am=150.00" 
                        alt="UPI Payment QR Code"
                        className="upi-qr-img"
                      />
                    </div>
                    <p>Scan this QR code using your UPI app (GPay, PhonePe, Paytm)</p>
                  </div>
                  
                  <div className="form-group">
                    <label>Or Enter UPI ID (VPA)</label>
                    <input
                      type="text"
                      placeholder="e.g. username@upi"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'COD' && (
                <div className="cod-notes fade-in">
                  <p><strong>Cash on Delivery selected.</strong></p>
                  <span>You will pay the courier rider in cash or card swipe upon arrival. Please ensure someone is available at the delivery location.</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Platter Summary */}
          <div className="checkout-summary-section">
            <div className="summary-card">
              <h3>Order Platter</h3>
              <div className="divider-gold" />

              <div className="summary-items-list">
                {cartItems.map(item => (
                  <div key={item._id || item.id} className="summary-item-row">
                    <span>{item.name} <strong>x {item.quantity}</strong></span>
                    <span>₹{Number(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="summary-bill-details">
                <div className="bill-detail-row">
                  <span>Platter Subtotal</span>
                  <span>₹{cartTotal.toFixed(2)}</span>
                </div>
                <div className="bill-detail-row">
                  <span>Luxury Delivery Fee</span>
                  <span>₹5.00</span>
                </div>
                <div className="bill-detail-row total-row">
                  <span>Total Amount</span>
                  <span className="gold-highlight">₹{Number(cartTotal + 5.00).toFixed(2)}</span>
                </div>
              </div>

              {errorMsg && <div className="error-banner">{errorMsg}</div>}

              <button
                type="submit"
                className="checkout-place-btn"
                disabled={submitting}
              >
                {submitting ? 'Placing Order...' : (
                  <>
                    Complete Order <ArrowRight size={16} />
                  </>
                )}
              </button>

              <div className="secure-badge">
                <ShieldCheck size={16} />
                <span>Encrypted 256-bit Secure Gateway</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
