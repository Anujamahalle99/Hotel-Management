import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar as CalendarIcon, Clock, Users, CheckCircle, Info } from 'lucide-react';
import { AuthContext, API_BASE_URL } from '../context/AuthContext';
import './TableReservation.css';

const TableReservation = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [guests, setGuests] = useState(2);
  const [selectedTable, setSelectedTable] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const timeSlots = [
    '12:00 PM - 02:00 PM',
    '02:00 PM - 04:00 PM',
    '04:00 PM - 06:00 PM',
    '07:00 PM - 09:00 PM',
    '09:00 PM - 11:00 PM'
  ];

  // Set default contact details if logged in
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone || '');
    }
  }, [user]);

  // Set default tomorrow date
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setDate(tomorrow.toISOString().split('T')[0]);
  }, []);

  const tables = [
    { id: 'T1', name: 'Table 1', type: 'Window Side', capacity: 2, status: 'available' },
    { id: 'T2', name: 'Table 2', type: 'Window Side', capacity: 2, status: 'available' },
    { id: 'T3', name: 'Table 3', type: 'Window Side', capacity: 4, status: 'booked' },
    { id: 'T4', name: 'Table 4', type: 'Window Side', capacity: 4, status: 'available' },
    { id: 'T5', name: 'Table 5', type: 'Main Lounge', capacity: 6, status: 'available' },
    { id: 'T6', name: 'Table 6', type: 'Main Lounge', capacity: 6, status: 'available' },
    { id: 'T7', name: 'Table 7', type: 'Main Lounge', capacity: 4, status: 'booked' },
    { id: 'T8', name: 'Table 8', type: 'Main Lounge', capacity: 2, status: 'available' },
    { id: 'VIP1', name: 'VIP Gold Salon', type: 'Private Room', capacity: 8, status: 'available' },
    { id: 'VIP2', name: 'VIP Gold Salon', type: 'Private Room', capacity: 10, status: 'available' }
  ];

  const handleTableClick = (table) => {
    if (table.status === 'booked') return;
    if (guests > table.capacity) {
      setErrorMsg(`Warning: ${table.name} has a maximum capacity of ${table.capacity} guests.`);
      setTimeout(() => setErrorMsg(''), 4000);
      return;
    }
    setSelectedTable(table.id);
  };

  const handleBookTable = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      // Redirect to login
      navigate('/login', { state: { from: '/book' } });
      return;
    }

    if (!date || !timeSlot || !selectedTable || !phone) {
      setErrorMsg('Please complete all selections, including phone number and table.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          date,
          timeSlot,
          guests,
          tableNumber: selectedTable
        })
      });

      const data = await res.json();

      if (res.ok) {
        setConfirmedBookingData(data);
        setBookingConfirmed(true);
      } else {
        setErrorMsg(data.message || 'Failed to complete reservation.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Connection error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (bookingConfirmed && confirmedBookingData) {
    return (
      <div className="booking-confirmation-screen fade-in">
        <div className="confirmation-card">
          <CheckCircle size={64} className="success-icon pulse-gold" />
          <h2>Reservation Confirmed</h2>
          <div className="divider-gold center" />
          <p className="conf-tagline">We have reserved a table on your behalf at The Grand Sterling.</p>

          <div className="conf-details-box">
            <div className="conf-detail-row">
              <span>Guest Name:</span>
              <strong>{confirmedBookingData.name}</strong>
            </div>
            <div className="conf-detail-row">
              <span>Date:</span>
              <strong>{confirmedBookingData.date}</strong>
            </div>
            <div className="conf-detail-row">
              <span>Time Slot:</span>
              <strong>{confirmedBookingData.timeSlot}</strong>
            </div>
            <div className="conf-detail-row">
              <span>Guests:</span>
              <strong>{confirmedBookingData.guests} Persons</strong>
            </div>
            <div className="conf-detail-row">
              <span>Selected Table:</span>
              <strong className="gold-highlight">Table {confirmedBookingData.tableNumber}</strong>
            </div>
            <div className="conf-detail-row">
              <span>Booking Status:</span>
              <span className="status-label-confirmed">{confirmedBookingData.status}</span>
            </div>
          </div>

          <div className="conf-actions">
            <button onClick={() => navigate('/profile')} className="view-reservations-btn">
              My Reservations
            </button>
            <button onClick={() => navigate('/')} className="go-home-btn">
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reservation-page">
      <div className="menu-banner reservation-banner">
        <div className="banner-overlay" />
        <div className="banner-content">
          <span className="banner-tag">SECURE A PLACEMENT</span>
          <h2>Table Reservations</h2>
          <p>Dine in luxury. Book your exclusive lounge table or VIP lounge</p>
        </div>
      </div>

      <div className="reservation-container">
        <form onSubmit={handleBookTable} className="reservation-grid">
          {/* Reservation Forms */}
          <div className="booking-form-section">
            <h3>Reservation Details</h3>
            <div className="divider-gold" />

            <div className="form-group-row">
              <div className="form-group">
                <label>Date</label>
                <div className="input-with-icon">
                  <CalendarIcon size={16} />
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Number of Guests</label>
                <div className="input-with-icon">
                  <Users size={16} />
                  <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Select Time Slot</label>
              <div className="time-slots-grid">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`time-slot-btn ${timeSlot === slot ? 'selected' : ''}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    <Clock size={14} />
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="contact-details-subform">
              <h4>Guest Information</h4>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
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
                    required
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {errorMsg && <div className="error-banner">{errorMsg}</div>}

            <button
              type="submit"
              className="submit-booking-btn"
              disabled={submitting}
            >
              {submitting ? 'Reserving...' : user ? 'Confirm Reservation' : 'Login & Book Table'}
            </button>
          </div>

          {/* Interactive Table floor plan */}
          <div className="interactive-floorplan-section">
            <div className="floorplan-header">
              <h3>Interactive Floor Plan</h3>
              <span>Select an available table that matches your guest count.</span>
            </div>
            
            <div className="map-legend">
              <div className="legend-item"><span className="legend-dot available"></span> Available</div>
              <div className="legend-item"><span className="legend-dot booked"></span> Booked</div>
              <div className="legend-item"><span className="legend-dot selected"></span> Your Choice</div>
            </div>

            {/* Restaurant Table grid layout */}
            <div className="restaurant-floor-grid">
              <div className="stage-bar-block">BAR & LOUNGE BACKDROP</div>
              
              <div className="tables-layout">
                {tables.map((table) => {
                  const isBooked = table.status === 'booked';
                  const isSelected = selectedTable === table.id;
                  
                  return (
                    <button
                      key={table.id}
                      type="button"
                      className={`floor-table-node ${table.id.includes('VIP') ? 'vip-room' : ''} ${isBooked ? 'booked' : 'available'} ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleTableClick(table)}
                      disabled={isBooked}
                    >
                      <div className="table-shape">
                        <span>{table.name}</span>
                        <small>{table.capacity} Max</small>
                      </div>
                      <span className="table-hover-badge">{table.type}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="selected-table-helper">
              <Info size={16} />
              {selectedTable ? (
                <p>You have selected <strong className="gold-highlight">Table {selectedTable}</strong> ({tables.find(t=>t.id===selectedTable)?.type})</p>
              ) : (
                <p>Please click a table node on the floor map to assign it to your reservation.</p>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TableReservation;
