import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, ClipboardList, Calendar, MapPin, Phone, ShieldCheck, Mail, LogOut } from 'lucide-react';
import { AuthContext, API_BASE_URL } from '../context/AuthContext';
import './Profile.css';

const Profile = () => {
  const { user, token, logout, updateProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'bookings', 'edit'
  
  // Orders & Bookings State
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Profile Edit State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
      setAddress(user.address || '');
    }
  }, [user]);

  // Fetch Orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/orders/myorders`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingOrders(false);
      }
    };

    if (token) {
      fetchOrders();
    }
  }, [token]);

  // Fetch Bookings
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/bookings/mybookings`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setBookings(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingBookings(false);
      }
    };

    if (token) {
      fetchBookings();
    }
  }, [token]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdateError('');
    setUpdateSuccess(false);
    setUpdating(true);

    try {
      const data = { name, phone, address };
      if (password) data.password = password;

      await updateProfile(data);
      setUpdateSuccess(true);
      setPassword(''); // Clear password field
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (err) {
      setUpdateError(err.message || 'Failed to update profile.');
    } finally {
      setUpdating(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="profile-page fade-in">
      <div className="profile-container">
        
        {/* User Card Sidebar */}
        <div className="profile-sidebar">
          <div className="profile-user-card">
            <div className="avatar-circle">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h4>{user.name}</h4>
            <span className="user-role-badge">{user.role} Member</span>
            
            <div className="user-quick-details">
              <div className="quick-row">
                <Mail size={14} />
                <span>{user.email}</span>
              </div>
              {user.phone && (
                <div className="quick-row">
                  <Phone size={14} />
                  <span>{user.phone}</span>
                </div>
              )}
            </div>

            <button onClick={handleLogout} className="sidebar-logout-btn">
              <LogOut size={16} /> Logout Profile
            </button>
          </div>

          <div className="profile-tabs-selector">
            <button 
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <ClipboardList size={18} /> Order History
            </button>
            <button 
              className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              <Calendar size={18} /> Table Bookings
            </button>
            <button 
              className={`tab-btn ${activeTab === 'edit' ? 'active' : ''}`}
              onClick={() => setActiveTab('edit')}
            >
              <User size={18} /> Edit Profile
            </button>
          </div>
        </div>

        {/* Dynamic content card panel */}
        <div className="profile-main-panel">
          
          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="profile-panel-card">
              <h3>Gourmet Orders</h3>
              <div className="divider-gold" />

              {loadingOrders ? (
                <p className="loading-txt">Querying past menus...</p>
              ) : orders.length === 0 ? (
                <div className="panel-empty-state">
                  <ClipboardList size={48} className="gold-icon" />
                  <p>You have not placed any orders yet.</p>
                  <button onClick={() => navigate('/menu')} className="go-shop-btn">
                    Order Food Now
                  </button>
                </div>
              ) : (
                <div className="orders-list">
                  {orders.map((order) => (
                    <div key={order._id || order.id} className="order-history-card">
                      <div className="order-card-header">
                        <div>
                          <span className="order-ref-label">Reference:</span>
                          <h5>{order.trackingNumber}</h5>
                        </div>
                        <span className={`order-status-badge ${order.orderStatus.toLowerCase().replace(/\s/g, '-')}`}>
                          {order.orderStatus}
                        </span>
                      </div>
                      
                      <div className="order-card-details">
                        <div className="order-items-summary">
                          {order.items.map((item, idx) => (
                            <span key={idx}>
                              {item.name} <strong>x{item.quantity}</strong>
                            </span>
                          ))}
                        </div>
                        <div className="order-financials">
                          <span>Paid: <strong>₹{Number(order.totalAmount).toFixed(2)}</strong></span>
                          <span>Method: <strong>{order.paymentMethod}</strong></span>
                        </div>
                      </div>

                      <div className="order-card-footer">
                        <span>Date: {new Date(order.createdAt || order.date).toLocaleDateString()}</span>
                        <button 
                          onClick={() => navigate(`/confirmation/${order._id || order.id}`)}
                          className="track-order-btn-link"
                        >
                          Track Live
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BOOKINGS TAB */}
          {activeTab === 'bookings' && (
            <div className="profile-panel-card">
              <h3>Table Reservations</h3>
              <div className="divider-gold" />

              {loadingBookings ? (
                <p className="loading-txt">Accessing calendars...</p>
              ) : bookings.length === 0 ? (
                <div className="panel-empty-state">
                  <Calendar size={48} className="gold-icon" />
                  <p>You have no table bookings registered.</p>
                  <button onClick={() => navigate('/book')} className="go-shop-btn">
                    Book a Table
                  </button>
                </div>
              ) : (
                <div className="bookings-list">
                  {bookings.map((booking) => (
                    <div key={booking._id || booking.id} className="booking-history-card">
                      <div className="booking-card-header">
                        <div>
                          <span className="booking-label">Reservation Date:</span>
                          <h5>{booking.date}</h5>
                        </div>
                        <span className={`booking-status-badge ${booking.status.toLowerCase()}`}>
                          {booking.status}
                        </span>
                      </div>
                      
                      <div className="booking-card-body">
                        <div className="booking-info-row">
                          <span>Time Slot:</span>
                          <strong>{booking.timeSlot}</strong>
                        </div>
                        <div className="booking-info-row">
                          <span>Guest Count:</span>
                          <strong>{booking.guests} Persons</strong>
                        </div>
                        <div className="booking-info-row">
                          <span>Assigned Placed:</span>
                          <strong className="gold-highlight">Table {booking.tableNumber}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* EDIT PROFILE TAB */}
          {activeTab === 'edit' && (
            <div className="profile-panel-card">
              <h3>Profile Settings</h3>
              <div className="divider-gold" />

              {updateSuccess && <div className="success-banner-alert"><ShieldCheck size={16} /> Profile updated successfully.</div>}
              {updateError && <div className="error-banner">{updateError}</div>}

              <form onSubmit={handleUpdateProfile} className="profile-edit-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Street Address (For Order Placements)</label>
                  <textarea
                    rows="3"
                    placeholder="Enter full address details"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '20px' }}>
                  <label>Update Password (leave blank to keep current)</label>
                  <input
                    type="password"
                    placeholder="Enter new security password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <button type="submit" className="save-profile-btn" disabled={updating}>
                  {updating ? 'Saving Changes...' : 'Save Settings'}
                </button>
              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default Profile;
