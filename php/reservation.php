<?php
// php/reservation.php
require_once 'config/db.php';

$page_title = "Table Reservation";
$extra_css = ["reservation.css"];
require 'includes/header.php';

$user_logged_in = is_logged_in() ? 'true' : 'false';
?>

<div class="reservation-page" id="reservationPageBody">
    <!-- Banner -->
    <div class="menu-banner reservation-banner">
        <div class="banner-overlay"></div>
        <div class="banner-content">
            <span class="banner-tag">SECURE A PLACEMENT</span>
            <h2>Table Reservations</h2>
            <p>Dine in luxury. Book your exclusive lounge table or VIP salon.</p>
        </div>
    </div>

    <!-- Booking Form & Map -->
    <div class="reservation-container" id="bookingFormContainer">
        <form id="bookingForm" class="reservation-grid">
            <!-- Details Form -->
            <div class="booking-form-section">
                <h3>Reservation Details</h3>
                <div class="divider-gold"></div>

                <div class="form-group-row">
                    <div class="form-group">
                        <label for="bookingDate">Date</label>
                        <div class="input-with-icon">
                            <i data-lucide="calendar" style="width:16px; height:16px;"></i>
                            <input
                                type="date"
                                id="bookingDate"
                                required
                                min="<?php echo date('Y-m-d'); ?>"
                            >
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="bookingGuests">Number of Guests</label>
                        <div class="input-with-icon">
                            <i data-lucide="users" style="width:16px; height:16px;"></i>
                            <select id="bookingGuests">
                                <?php for ($i = 1; $i <= 10; $i++): ?>
                                    <option value="<?php echo $i; ?>" <?php echo $i == 2 ? 'selected' : ''; ?>>
                                        <?php echo $i; ?> <?php echo $i == 1 ? 'Guest' : 'Guests'; ?>
                                    </option>
                                <?php endfor; ?>
                            </select>
                        </div>
                    </div>
                </div>

                <div class="form-group">
                    <label>Select Time Slot</label>
                    <div class="time-slots-grid" id="timeSlotsGrid">
                        <button type="button" class="time-slot-btn" data-slot="12:00 PM - 02:00 PM">
                            <i data-lucide="clock" style="width:14px; height:14px;"></i> 12:00 PM - 02:00 PM
                        </button>
                        <button type="button" class="time-slot-btn" data-slot="02:00 PM - 04:00 PM">
                            <i data-lucide="clock" style="width:14px; height:14px;"></i> 02:00 PM - 04:00 PM
                        </button>
                        <button type="button" class="time-slot-btn" data-slot="04:00 PM - 06:00 PM">
                            <i data-lucide="clock" style="width:14px; height:14px;"></i> 04:00 PM - 06:00 PM
                        </button>
                        <button type="button" class="time-slot-btn" data-slot="07:00 PM - 09:00 PM">
                            <i data-lucide="clock" style="width:14px; height:14px;"></i> 07:00 PM - 09:00 PM
                        </button>
                        <button type="button" class="time-slot-btn" data-slot="09:00 PM - 11:00 PM">
                            <i data-lucide="clock" style="width:14px; height:14px;"></i> 09:00 PM - 11:00 PM
                        </button>
                    </div>
                </div>

                <!-- Guest Info details -->
                <div class="contact-details-subform">
                    <h4>Guest Information</h4>
                    <div class="form-group">
                        <label for="bookingName">Full Name</label>
                        <input
                            type="text"
                            id="bookingName"
                            required
                            placeholder="Your Name"
                            value="<?php echo $logged_user ? htmlspecialchars($logged_user['name']) : ''; ?>"
                        >
                    </div>

                    <div class="form-group-row">
                        <div class="form-group">
                            <label for="bookingEmail">Email Address</label>
                            <input
                                type="email"
                                id="bookingEmail"
                                required
                                placeholder="name@email.com"
                                value="<?php echo $logged_user ? htmlspecialchars($logged_user['email']) : ''; ?>"
                            >
                        </div>
                        <div class="form-group">
                            <label for="bookingPhone">Contact Phone</label>
                            <input
                                type="tel"
                                id="bookingPhone"
                                required
                                placeholder="+1 (555) 000-0000"
                                value="<?php echo $logged_user ? htmlspecialchars($logged_user['phone']) : ''; ?>"
                            >
                        </div>
                    </div>
                </div>

                <div id="bookingErrorBanner" class="error-banner" style="display: none;"></div>

                <button type="submit" class="submit-booking-btn" id="submitBookingBtn">
                    <?php echo $logged_user ? 'Confirm Reservation' : 'Login & Book Table'; ?>
                </button>
            </div>

            <!-- Floorplan Section -->
            <div class="interactive-floorplan-section">
                <div class="floorplan-header">
                    <h3>Interactive Floor Plan</h3>
                    <span>Select an available table that matches your guest count.</span>
                </div>
                
                <div class="map-legend">
                    <div class="legend-item"><span class="legend-dot available"></span> Available</div>
                    <div class="legend-item"><span class="legend-dot booked"></span> Booked</div>
                    <div class="legend-item"><span class="legend-dot selected"></span> Your Choice</div>
                </div>

                <!-- Floorplan Grid layout -->
                <div class="restaurant-floor-grid">
                    <div class="stage-bar-block">BAR & LOUNGE BACKDROP</div>
                    
                    <div class="tables-layout" id="tablesLayoutContainer">
                        <!-- Loaded by JS -->
                    </div>
                </div>

                <div class="selected-table-helper">
                    <i data-lucide="info" style="width:16px; height:16px;"></i>
                    <span id="selectedTableHelperText">Please click a table node on the floor map to assign it.</span>
                </div>
            </div>
        </form>
    </div>

    <!-- Success Confirmation screen (hidden by default) -->
    <div class="booking-confirmation-screen" id="bookingSuccessScreen" style="display: none;">
        <div class="confirmation-card fade-in">
            <i data-lucide="check-circle" class="success-icon pulse-gold" style="width: 64px; height: 64px;"></i>
            <h2>Reservation Confirmed</h2>
            <div class="divider-gold center"></div>
            <p class="conf-tagline">We have reserved a table on your behalf at The Grand Sterling.</p>

            <div class="conf-details-box">
                <div class="conf-detail-row">
                    <span>Guest Name:</span>
                    <strong id="confGuestName"></strong>
                </div>
                <div class="conf-detail-row">
                    <span>Date:</span>
                    <strong id="confDate"></strong>
                </div>
                <div class="conf-detail-row">
                    <span>Time Slot:</span>
                    <strong id="confTimeSlot"></strong>
                </div>
                <div class="conf-detail-row">
                    <span>Guests:</span>
                    <strong id="confGuests"></strong>
                </div>
                <div class="conf-detail-row">
                    <span>Selected Table:</span>
                    <strong id="confTable" class="gold-highlight"></strong>
                </div>
                <div class="conf-detail-row">
                    <span>Booking Status:</span>
                    <span class="status-label-confirmed" id="confStatus">Pending</span>
                </div>
            </div>

            <div class="conf-actions">
                <a href="profile.php" class="view-reservations-btn" style="text-align: center; display: block;">
                    My Reservations
                </a>
                <a href="index.php" class="go-home-btn" style="text-align: center; display: block;">
                    Back to Home
                </a>
            </div>
        </div>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    const isUserLoggedIn = <?php echo $user_logged_in; ?>;
    
    // Set tomorrow as default date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('bookingDate').value = tomorrow.toISOString().split('T')[0];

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

    let selectedTableId = '';
    let selectedTimeSlot = '';

    const tablesLayoutContainer = document.getElementById('tablesLayoutContainer');
    const selectedTableHelperText = document.getElementById('selectedTableHelperText');
    const bookingErrorBanner = document.getElementById('bookingErrorBanner');

    // Time Slot Selection
    const slotBtns = document.querySelectorAll('.time-slot-btn');
    slotBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            slotBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedTimeSlot = btn.dataset.slot;
        });
    });

    // Render floor tables
    function renderFloorPlan() {
        let html = '';
        tables.forEach(table => {
            const isBooked = table.status === 'booked';
            const isSelected = selectedTableId === table.id;
            const isVIP = table.id.startsWith('VIP');
            
            html += `
                <button
                    type="button"
                    class="floor-table-node ${isVIP ? 'vip-room' : ''} ${isBooked ? 'booked' : 'available'} ${isSelected ? 'selected' : ''}"
                    onclick="selectFloorTable('${table.id}', ${table.capacity}, '${table.status}')"
                    ${isBooked ? 'disabled' : ''}
                >
                    <div class="table-shape">
                        <span>${table.name}</span>
                        <small>${table.capacity} Max</small>
                    </div>
                    <span class="table-hover-badge">${table.type}</span>
                </button>
            `;
        });
        tablesLayoutContainer.innerHTML = html;
    }

    window.selectFloorTable = (tableId, capacity, status) => {
        if (status === 'booked') return;
        
        const guestsInputVal = parseInt(document.getElementById('bookingGuests').value) || 2;
        if (guestsInputVal > capacity) {
            showError(`Warning: Table ${tableId} has a maximum capacity of ${capacity} guests.`);
            return;
        }

        selectedTableId = tableId;
        selectedTableHelperText.innerHTML = `You have selected <strong class="gold-highlight">Table ${selectedTableId}</strong> (${tables.find(t=>t.id===tableId).type})`;
        renderFloorPlan();
    };

    function showError(msg) {
        bookingErrorBanner.textContent = msg;
        bookingErrorBanner.style.display = 'block';
        setTimeout(() => {
            bookingErrorBanner.style.display = 'none';
        }, 5000);
    }

    // Form submission
    const bookingForm = document.getElementById('bookingForm');
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        bookingErrorBanner.style.display = 'none';

        if (!isUserLoggedIn) {
            window.location.href = 'login.php';
            return;
        }

        if (!selectedTimeSlot) {
            showError('Please select a time slot.');
            return;
        }

        if (!selectedTableId) {
            showError('Please select a table from the floor map.');
            return;
        }

        const name = document.getElementById('bookingName').value;
        const email = document.getElementById('bookingEmail').value;
        const phone = document.getElementById('bookingPhone').value;
        const date = document.getElementById('bookingDate').value;
        const guests = parseInt(document.getElementById('bookingGuests').value);

        const submitBtn = document.getElementById('submitBookingBtn');
        submitBtn.textContent = 'Reserving...';
        submitBtn.disabled = true;

        fetch('api/booking.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name,
                email,
                phone,
                date,
                timeSlot: selectedTimeSlot,
                guests,
                tableNumber: selectedTableId
            })
        })
        .then(res => {
            if (res.ok) return res.json();
            return res.json().then(err => { throw err; });
        })
        .then(data => {
            // Render confirmation screen
            document.getElementById('bookingFormContainer').style.display = 'none';
            
            document.getElementById('confGuestName').textContent = data.name;
            document.getElementById('confDate').textContent = data.date;
            document.getElementById('confTimeSlot').textContent = data.timeSlot;
            document.getElementById('confGuests').textContent = `${data.guests} Persons`;
            document.getElementById('confTable').textContent = `Table ${data.tableNumber}`;
            document.getElementById('confStatus').textContent = data.status;

            document.getElementById('bookingSuccessScreen').style.display = 'block';
            window.scrollTo(0,0);
        })
        .catch(err => {
            showError(err.message || 'Failed to submit reservation.');
            submitBtn.textContent = 'Confirm Reservation';
            submitBtn.disabled = false;
        });
    });

    renderFloorPlan();
});
</script>

<?php require 'includes/footer.php'; ?>
