import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { IndianRupee, Utensils, Calendar, Users, Edit, Trash2, Check, X, ShieldAlert, Plus } from 'lucide-react';
import { AuthContext, API_BASE_URL } from '../context/AuthContext';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('stats'); // 'stats', 'menu', 'orders', 'bookings', 'customers'
  
  // Dashboard Analytics Data
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    activeOrders: 0,
    completedOrders: 0,
    salesChart: []
  });

  // State Management Lists
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  
  // Loading states
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(true);

  // Menu Form states (Add/Edit)
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingFoodId, setEditingFoodId] = useState(null);
  
  const [foodName, setFoodName] = useState('');
  const [foodPrice, setFoodPrice] = useState('');
  const [foodDesc, setFoodDesc] = useState('');
  const [foodCategory, setFoodCategory] = useState('Starter');
  const [foodImage, setFoodImage] = useState('');
  const [foodAvailable, setFoodAvailable] = useState(true);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Table assignment state
  const [assigningBookingId, setAssigningBookingId] = useState(null);
  const [tempTableNumber, setTempTableNumber] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    if (user && user.role !== 'admin') {
      navigate('/profile');
    }
  }, [user, token, navigate]);

  // Fetch Stats
  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      const res = await fetch(`${API_BASE_URL}/orders/stats/summary`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch Menu
  const fetchMenu = async () => {
    try {
      setLoadingMenu(true);
      const res = await fetch(`${API_BASE_URL}/food`);
      if (res.ok) {
        const data = await res.json();
        setFoods(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMenu(false);
    }
  };

  // Fetch Orders
  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await fetch(`${API_BASE_URL}/orders`, {
        headers: { 'Authorization': `Bearer ${token}` }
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

  // Fetch Bookings
  const fetchBookings = async () => {
    try {
      setLoadingBookings(true);
      const res = await fetch(`${API_BASE_URL}/bookings`, {
        headers: { 'Authorization': `Bearer ${token}` }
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

  // Fetch Customers
  const fetchCustomers = async () => {
    try {
      setLoadingCustomers(true);
      const res = await fetch(`${API_BASE_URL}/auth/customers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCustomers(false);
    }
  };

  // Trigger loads based on active tab
  useEffect(() => {
    if (token && user && user.role === 'admin') {
      if (activeTab === 'stats') fetchStats();
      if (activeTab === 'menu') fetchMenu();
      if (activeTab === 'orders') fetchOrders();
      if (activeTab === 'bookings') fetchBookings();
      if (activeTab === 'customers') fetchCustomers();
    }
  }, [activeTab, token, user]);

  const showFeedback = (success, message) => {
    if (success) {
      setSuccessMessage(message);
      setTimeout(() => setSuccessMessage(''), 4500);
    } else {
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(''), 4500);
    }
  };

  // 1. MENU CRUD OPERATIONS
  const handleAddFood = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/food`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: foodName,
          price: Number(foodPrice),
          description: foodDesc,
          category: foodCategory,
          image: foodImage || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
          available: foodAvailable
        })
      });

      if (res.ok) {
        showFeedback(true, 'Dish added successfully to the menu Platter.');
        resetMenuForm();
        fetchMenu();
      } else {
        const data = await res.json();
        showFeedback(false, data.message || 'Failed to add dish.');
      }
    } catch (err) {
      console.error(err);
      showFeedback(false, 'Network error. Try again.');
    }
  };

  const handleEditFood = (food) => {
    setEditingFoodId(food._id || food.id);
    setFoodName(food.name);
    setFoodPrice(food.price);
    setFoodDesc(food.description);
    setFoodCategory(food.category);
    setFoodImage(food.image);
    setFoodAvailable(food.available);
    setShowAddForm(true); // Share form container
  };

  const handleUpdateFood = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/food/${editingFoodId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: foodName,
          price: Number(foodPrice),
          description: foodDesc,
          category: foodCategory,
          image: foodImage,
          available: foodAvailable
        })
      });

      if (res.ok) {
        showFeedback(true, 'Dish specifications updated successfully.');
        resetMenuForm();
        fetchMenu();
      } else {
        const data = await res.json();
        showFeedback(false, data.message || 'Failed to update dish.');
      }
    } catch (err) {
      console.error(err);
      showFeedback(false, 'Network error. Try again.');
    }
  };

  const handleDeleteFood = async (id) => {
    if (!window.confirm('Are you sure you want to retire this culinary selection from the database?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/food/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showFeedback(true, 'Dish retired successfully.');
        fetchMenu();
      } else {
        showFeedback(false, 'Failed to delete dish.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const resetMenuForm = () => {
    setShowAddForm(false);
    setEditingFoodId(null);
    setFoodName('');
    setFoodPrice('');
    setFoodDesc('');
    setFoodCategory('Starter');
    setFoodImage('');
    setFoodAvailable(true);
  };

  // 2. ORDER MANAGEMENTS
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ orderStatus: newStatus })
      });
      if (res.ok) {
        showFeedback(true, `Order status updated to: ${newStatus}`);
        fetchOrders();
      } else {
        showFeedback(false, 'Failed to update order status.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePaymentStatus = async (orderId, newPayStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ paymentStatus: newPayStatus })
      });
      if (res.ok) {
        showFeedback(true, `Payment status updated to: ${newPayStatus}`);
        fetchOrders();
      } else {
        showFeedback(false, 'Failed to update payment status.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 3. BOOKING MANAGEMENTS
  const handleApproveBooking = async (bookingId) => {
    if (!tempTableNumber) {
      alert('Please assign a table code (e.g. T5) to confirm.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'Confirmed',
          tableNumber: tempTableNumber
        })
      });
      if (res.ok) {
        showFeedback(true, 'Reservation confirmed, table coordinates assigned.');
        setAssigningBookingId(null);
        setTempTableNumber('');
        fetchBookings();
      } else {
        showFeedback(false, 'Failed to update reservation.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Cancel this table reservation?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'Cancelled' })
      });
      if (res.ok) {
        showFeedback(true, 'Reservation cancelled.');
        fetchBookings();
      } else {
        showFeedback(false, 'Failed to cancel reservation.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="admin-page fade-in">
      <div className="admin-container">
        
        {/* Navigation Sidebar */}
        <div className="admin-sidebar">
          <div className="admin-profile-badge">
            <ShieldAlert size={36} className="gold-icon" />
            <div>
              <h4>Admin Dashboard</h4>
              <span>System Concierge</span>
            </div>
          </div>

          <div className="admin-tabs">
            <button className={`admin-tab-btn ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
              Analytics Reports
            </button>
            <button className={`admin-tab-btn ${activeTab === 'menu' ? 'active' : ''}`} onClick={() => setActiveTab('menu')}>
              Menu Manager (CRUD)
            </button>
            <button className={`admin-tab-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
              Customer Orders
            </button>
            <button className={`admin-tab-btn ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
              Table Bookings
            </button>
            <button className={`admin-tab-btn ${activeTab === 'customers' ? 'active' : ''}`} onClick={() => setActiveTab('customers')}>
              Registered Customers
            </button>
          </div>
        </div>

        {/* Dynamic Panels */}
        <div className="admin-main-panel">
          
          {successMessage && <div className="admin-success-alert"><Check size={16} /> {successMessage}</div>}
          {errorMessage && <div className="admin-error-alert"><X size={16} /> {errorMessage}</div>}

          {/* 1. ANALYTICS & STATS PANEL */}
          {activeTab === 'stats' && (
            <div className="admin-panel-card">
              <h3>System Analytics</h3>
              <div className="divider-gold" />

              {loadingStats ? <p>Reading registry analytics...</p> : (
                <>
                  <div className="stats-kpi-grid">
                    <div className="kpi-card">
                      <div className="kpi-icon-wrapper"><IndianRupee size={20} /></div>
                      <div>
                        <span>Gross Revenue</span>
                        <h4>₹{analytics.totalRevenue.toFixed(2)}</h4>
                      </div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-icon-wrapper"><Utensils size={20} /></div>
                      <div>
                        <span>Delicacy Orders</span>
                        <h4>{analytics.totalOrders} Placed</h4>
                      </div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-icon-wrapper"><Calendar size={20} /></div>
                      <div>
                        <span>Active Orders</span>
                        <h4>{analytics.activeOrders} Cooking</h4>
                      </div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-icon-wrapper"><Users size={20} /></div>
                      <div>
                        <span>Completed Orders</span>
                        <h4>{analytics.completedOrders} Served</h4>
                      </div>
                    </div>
                  </div>

                  {/* SVG Line Graph */}
                  <div className="analytics-chart-container">
                    <h4>Revenue Metrics (Past 7 Days)</h4>
                    <div className="divider-gold" />
                    
                    {analytics.salesChart.length > 0 ? (
                      <div className="svg-chart-wrapper">
                        <svg viewBox="0 0 500 220" width="100%" height="220" className="analytics-svg">
                          {/* Grid Lines */}
                          <line x1="50" y1="20" x2="480" y2="20" stroke="#25221F" strokeWidth="1" />
                          <line x1="50" y1="70" x2="480" y2="70" stroke="#25221F" strokeWidth="1" />
                          <line x1="50" y1="120" x2="480" y2="120" stroke="#25221F" strokeWidth="1" />
                          <line x1="50" y1="170" x2="480" y2="170" stroke="#25221F" strokeWidth="1" />
                          
                          {/* Render Graph coordinates dynamically based on dates */}
                          {(() => {
                            const maxVal = Math.max(...analytics.salesChart.map(d=>d.sales), 100);
                            const points = analytics.salesChart.map((d, index) => {
                              const x = 50 + (index * (430 / 6));
                              const y = 170 - ((d.sales / maxVal) * 140);
                              return { x, y, label: d.name, value: d.sales };
                            });

                            const linePath = points.map(p => `${p.x},${p.y}`).join(' ');
                            
                            return (
                              <>
                                {/* Blue/Gold Line path */}
                                <polyline
                                  fill="none"
                                  stroke="var(--gold-primary)"
                                  strokeWidth="3"
                                  points={linePath}
                                />
                                
                                {/* Coordinates circles */}
                                {points.map((p, i) => (
                                  <g key={i}>
                                    <circle cx={p.x} cy={p.y} r="5" fill="#0A0908" stroke="var(--gold-primary)" strokeWidth="2" />
                                    {/* Tooltip value */}
                                    <text x={p.x} y={p.y - 12} fill="var(--text-primary)" fontSize="9" fontWeight="600" textAnchor="middle">
                                      ₹{Math.round(p.value)}
                                    </text>
                                    {/* Date tags */}
                                    <text x={p.x} y="195" fill="var(--text-secondary)" fontSize="9" textAnchor="middle">
                                      {p.label}
                                    </text>
                                  </g>
                                ))}
                              </>
                            );
                          })()}
                        </svg>
                      </div>
                    ) : (
                      <p>Chart data unavailable.</p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 2. MENU MANAGER CRUD PANEL */}
          {activeTab === 'menu' && (
            <div className="admin-panel-card">
              <div className="panel-card-header">
                <h3>Sterling Platter Directory</h3>
                {!showAddForm && (
                  <button className="add-dish-trigger-btn" onClick={() => setShowAddForm(true)}>
                    <Plus size={16} /> Add New Dish
                  </button>
                )}
              </div>
              <div className="divider-gold" />

              {showAddForm ? (
                <form onSubmit={editingFoodId ? handleUpdateFood : handleAddFood} className="dish-crud-form fade-in">
                  <h4>{editingFoodId ? 'Update Delicacy Specifications' : 'Register New Culinary Selection'}</h4>
                  
                  <div className="form-group">
                    <label>Dish Name</label>
                    <input type="text" required placeholder="e.g. Wagyu Ribeye" value={foodName} onChange={(e) => setFoodName(e.target.value)} />
                  </div>

                  <div className="form-group-row">
                    <div className="form-group">
                      <label>Price (₹)</label>
                      <input type="number" step="0.01" required placeholder="e.g. 150.00" value={foodPrice} onChange={(e) => setFoodPrice(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <select value={foodCategory} onChange={(e) => setFoodCategory(e.target.value)}>
                        <option value="Starter">Starter</option>
                        <option value="Main Course">Main Course</option>
                        <option value="Dessert">Dessert</option>
                        <option value="Beverages">Beverages</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Description (Aesthetic summary of flavors)</label>
                    <textarea rows="3" required placeholder="Describe ingredients, cooking techniques, and presentation..." value={foodDesc} onChange={(e) => setFoodDesc(e.target.value)} />
                  </div>

                  <div className="form-group">
                    <label>Image URL</label>
                    <input type="url" placeholder="https://images.unsplash.com/..." value={foodImage} onChange={(e) => setFoodImage(e.target.value)} />
                  </div>

                  <div className="form-checkbox-group">
                    <input type="checkbox" id="avail-check" checked={foodAvailable} onChange={(e) => setFoodAvailable(e.target.checked)} />
                    <label htmlFor="avail-check">Available immediately in kitchen directory</label>
                  </div>

                  <div className="form-actions-crud">
                    <button type="submit" className="save-dish-btn">{editingFoodId ? 'Update Specifications' : 'Add to Platter'}</button>
                    <button type="button" className="cancel-dish-btn" onClick={resetMenuForm}>Cancel</button>
                  </div>
                </form>
              ) : loadingMenu ? <p>Retrieving kitchen files...</p> : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>Dish Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Availability</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {foods.map((food) => (
                        <tr key={food._id || food.id}>
                          <td><img src={food.image} alt={food.name} className="table-thumbnail-img" /></td>
                          <td><strong>{food.name}</strong></td>
                          <td>{food.category}</td>
                          <td className="gold-highlight">₹{Number(food.price).toFixed(2)}</td>
                          <td>
                            <span className={`table-status-label ${food.available ? 'active' : 'oos'}`}>
                              {food.available ? 'Available' : 'Sold Out'}
                            </span>
                          </td>
                          <td className="actions-cell">
                            <button className="edit-btn-admin" onClick={() => handleEditFood(food)} title="Edit"><Edit size={16} /></button>
                            <button className="delete-btn-admin" onClick={() => handleDeleteFood(food._id || food.id)} title="Retire"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 3. ORDER MANAGEMENT PANEL */}
          {activeTab === 'orders' && (
            <div className="admin-panel-card">
              <h3>Active Deliveries</h3>
              <div className="divider-gold" />

              {loadingOrders ? <p>Loading customer order logs...</p> : orders.length === 0 ? <p>No orders currently recorded.</p> : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Customer</th>
                        <th>Grand Total</th>
                        <th>Payment Status</th>
                        <th>Order Stage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((ord) => (
                        <tr key={ord._id || ord.id}>
                          <td><strong>{ord.trackingNumber}</strong></td>
                          <td>
                            <div>
                              <p className="table-row-primary">{ord.shippingAddress.name}</p>
                              <small className="table-row-secondary">{ord.shippingAddress.phone}</small>
                            </div>
                          </td>
                          <td className="gold-highlight">₹{Number(ord.totalAmount).toFixed(2)}</td>
                          <td>
                            <select 
                              className={`payment-select-dropdown ${ord.paymentStatus.toLowerCase()}`}
                              value={ord.paymentStatus} 
                              onChange={(e) => handleUpdatePaymentStatus(ord._id || ord.id, e.target.value)}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Paid">Paid</option>
                              <option value="Failed">Failed</option>
                            </select>
                          </td>
                          <td>
                            <select 
                              className={`status-select-dropdown ${ord.orderStatus.toLowerCase().replace(/\s/g, '-')}`}
                              value={ord.orderStatus} 
                              onChange={(e) => handleUpdateOrderStatus(ord._id || ord.id, e.target.value)}
                            >
                              <option value="Placed">Placed</option>
                              <option value="Preparing">Preparing</option>
                              <option value="Out for Delivery">Out for Delivery</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 4. TABLE RESERVATIONS PANEL */}
          {activeTab === 'bookings' && (
            <div className="admin-panel-card">
              <h3>Table Booking Schedules</h3>
              <div className="divider-gold" />

              {loadingBookings ? <p>Accessing reservation files...</p> : bookings.length === 0 ? <p>No reservations currently logged.</p> : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Guest Details</th>
                        <th>Date & Time</th>
                        <th>Count</th>
                        <th>Assigned Coordinates</th>
                        <th>Status / Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((bk) => (
                        <tr key={bk._id || bk.id}>
                          <td>
                            <div>
                              <p className="table-row-primary">{bk.name}</p>
                              <small className="table-row-secondary">{bk.phone} / {bk.email}</small>
                            </div>
                          </td>
                          <td>
                            <div>
                              <p className="table-row-primary">{bk.date}</p>
                              <small className="table-row-secondary">{bk.timeSlot}</small>
                            </div>
                          </td>
                          <td>{bk.guests} Guests</td>
                          <td className="gold-highlight">
                            {assigningBookingId === (bk._id || bk.id) ? (
                              <div className="table-inline-assign">
                                <input 
                                  type="text" 
                                  placeholder="e.g. T5" 
                                  value={tempTableNumber} 
                                  onChange={(e) => setTempTableNumber(e.target.value)}
                                  className="table-assign-input"
                                />
                                <button className="confirm-assign-btn" onClick={() => handleApproveBooking(bk._id || bk.id)}><Check size={12} /></button>
                                <button className="cancel-assign-btn" onClick={() => setAssigningBookingId(null)}><X size={12} /></button>
                              </div>
                            ) : (
                              bk.tableNumber === 'Unassigned' ? (
                                <button className="assign-trigger-btn" onClick={() => { setAssigningBookingId(bk._id || bk.id); setTempTableNumber(''); }}>
                                  Assign Table
                                </button>
                              ) : (
                                `Table ${bk.tableNumber}`
                              )
                            )}
                          </td>
                          <td>
                            <div className="booking-status-actions-cell">
                              <span className={`table-status-label ${bk.status.toLowerCase()}`}>
                                {bk.status}
                              </span>
                              {bk.status === 'Pending' && (
                                <div className="action-buttons-wrapper">
                                  <button className="confirm-btn-admin" onClick={() => { setAssigningBookingId(bk._id || bk.id); setTempTableNumber('T1'); }} title="Confirm & Assign Table"><Check size={14} /></button>
                                  <button className="cancel-btn-admin" onClick={() => handleCancelBooking(bk._id || bk.id)} title="Cancel Booking"><X size={14} /></button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 5. REGISTERED CUSTOMERS PANEL */}
          {activeTab === 'customers' && (
            <div className="admin-panel-card">
              <h3>Registered Customer Accounts</h3>
              <div className="divider-gold" />

              {loadingCustomers ? <p>Opening account registries...</p> : customers.length === 0 ? <p>No customers currently registered.</p> : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Guest Name</th>
                        <th>Email coordinates</th>
                        <th>Contact Phone</th>
                        <th>Address Details</th>
                        <th>Joined Since</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((cust) => (
                        <tr key={cust._id || cust.id}>
                          <td><strong>{cust.name}</strong></td>
                          <td>{cust.email}</td>
                          <td>{cust.phone || 'N/A'}</td>
                          <td>{cust.address || 'N/A'}</td>
                          <td>{new Date(cust.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
