import BookingModel from '../models/bookingModel.js';

// @desc    Create new table reservation
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
  const { name, email, phone, date, timeSlot, guests } = req.body;

  try {
    if (!name || !email || !phone || !date || !timeSlot || !guests) {
      return res.status(400).json({ message: 'All booking fields are required' });
    }

    // Optional: add slot availability or validation logic if needed
    // In our application, we accept the reservation as 'Pending' first, and allow the admin to approve and assign a table.

    const booking = await BookingModel.create({
      user: req.user.id,
      name,
      email,
      phone,
      date,
      timeSlot,
      guests: Number(guests),
      tableNumber: 'Unassigned',
      status: 'Pending'
    });

    res.status(201).json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error placing table reservation' });
  }
};

// @desc    Get logged in user reservations
// @route   GET /api/bookings/mybookings
// @access  Private
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await BookingModel.find({ user: req.user.id });
    res.json(bookings);
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ message: 'Server error retrieving reservations' });
  }
};

// @desc    Get all table reservations
// @route   GET /api/bookings
// @access  Private/Admin
export const getBookings = async (req, res) => {
  try {
    const bookings = await BookingModel.find({});
    res.json(bookings);
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Server error retrieving table reservations' });
  }
};

// @desc    Update reservation status / assign table
// @route   PUT /api/bookings/:id
// @access  Private/Admin
export const updateBooking = async (req, res) => {
  const { status, tableNumber } = req.body;

  try {
    const booking = await BookingModel.findById(req.params.id);

    if (booking) {
      const updateData = {};
      if (status) updateData.status = status;
      if (tableNumber) updateData.tableNumber = tableNumber;

      const updatedBooking = await BookingModel.findByIdAndUpdate(req.params.id, updateData, { new: true });
      res.json(updatedBooking);
    } else {
      res.status(404).json({ message: 'Reservation not found' });
    }
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ message: 'Server error updating reservation' });
  }
};
