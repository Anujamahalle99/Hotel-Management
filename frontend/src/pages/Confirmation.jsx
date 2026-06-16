import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, ClipboardList, ChefHat, Bike, Home, AlertTriangle, ArrowRight } from 'lucide-react';
import { AuthContext, API_BASE_URL } from '../context/AuthContext';
import './Confirmation.css';

const Confirmation = () => {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Status mapping to step index
  const statusSteps = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'];

  const getStepIndex = (status) => {
    return statusSteps.indexOf(status);
  };

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/orders/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (res.ok) {
          const data = await res.json();
          setOrder(data);
        } else {
          setErrorMsg('Unable to retrieve tracking details.');
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Network error. Unable to connect to server.');
      } finally {
        setLoading(false);
      }
    };

    if (id && token) {
      fetchOrderDetails();
      
      // Poll database status every 10 seconds for real-time dashboard updates
      const pollTimer = setInterval(fetchOrderDetails, 10000);
      return () => clearInterval(pollTimer);
    }
  }, [id, token]);

  if (loading) {
    return (
      <div className="track-loading-container">
        <div className="spinner-gold" />
        <p>Loading tracking information...</p>
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="track-error-container fade-in">
        <AlertTriangle size={48} className="error-icon" />
        <h2>Tracking Unavailable</h2>
        <p>{errorMsg || 'Order details could not be found.'}</p>
        <button onClick={() => navigate('/menu')} className="go-back-menu-btn">
          Browse Menu
        </button>
      </div>
    );
  }

  const currentStep = getStepIndex(order.orderStatus);

  return (
    <div className="confirmation-page fade-in">
      <div className="confirmation-wrapper">
        
        {/* Header Summary */}
        <div className="receipt-header-card">
          <div className="celebration-badge">
            <Check size={28} />
          </div>
          <h2>Platter Registered Successfully</h2>
          <p>Your tracking reference is: <strong className="gold-highlight">{order.trackingNumber}</strong></p>
          <span className="order-date-label">Ordered on: {new Date(order.createdAt || order.date).toLocaleString()}</span>
        </div>

        {/* Real-time Order Tracker Visualizer */}
        <div className="tracker-timeline-card">
          <h3>Real-time Tracking</h3>
          <div className="divider-gold" />

          <div className="timeline-progress-bar-wrapper">
            {/* Status Steps */}
            <div className="timeline-steps">
              {statusSteps.map((step, index) => {
                const isCompleted = index <= currentStep;
                const isActive = index === currentStep;

                let iconNode = <ClipboardList size={20} />;
                if (index === 1) iconNode = <ChefHat size={20} />;
                if (index === 2) iconNode = <Bike size={20} />;
                if (index === 3) iconNode = <Home size={20} />;

                return (
                  <div key={step} className={`timeline-step-node ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}>
                    <div className="step-circle">
                      {index < currentStep ? <Check size={16} /> : iconNode}
                    </div>
                    <span className="step-name">{step}</span>
                  </div>
                );
              })}
            </div>
            
            {/* Background line fill indicator */}
            <div className="progress-bg-line">
              <div 
                className="progress-fill-line" 
                style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
              />
            </div>
          </div>

          <div className="tracker-status-description">
            {order.orderStatus === 'Placed' && <p>Your order is logged and awaiting kitchen review.</p>}
            {order.orderStatus === 'Preparing' && <p>Our Michelin-star culinary team is preparing your selection.</p>}
            {order.orderStatus === 'Out for Delivery' && <p>Your gourmet platter is with our luxury delivery courier.</p>}
            {order.orderStatus === 'Delivered' && <p className="success-txt">Delivered. Enjoy your fine dining experience!</p>}
          </div>
        </div>

        {/* Order Details & Summary Card */}
        <div className="order-receipt-card">
          <h3>Receipt Details</h3>
          <div className="divider-gold" />

          <div className="receipt-address-details">
            <h4>Delivery Coordinates</h4>
            <p><strong>{order.shippingAddress.name}</strong></p>
            <p>{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.zip}</p>
            <p>Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="receipt-items-table">
            <h4>Selections</h4>
            {order.items.map((item) => (
              <div key={item.foodId} className="receipt-item-row">
                <span className="item-name-qty">{item.name} <strong>x{item.quantity}</strong></span>
                <span className="item-total-cost">₹{Number(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="receipt-summary-footer">
            <div className="summary-row">
              <span>Payment Type:</span>
              <strong>{order.paymentMethod} ({order.paymentStatus})</strong>
            </div>
            <div className="summary-row total-amount-row">
              <span>Grand Total Paid:</span>
              <strong className="gold-highlight">₹{Number(order.totalAmount).toFixed(2)}</strong>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="confirmation-page-actions">
          <button onClick={() => navigate('/profile')} className="my-account-btn">
            Order History
          </button>
          <button onClick={() => navigate('/menu')} className="continue-ordering-btn">
            Browse Menu <ArrowRight size={16} />
          </button>
        </div>

      </div>
    </div>
  );
};

export default Confirmation;
