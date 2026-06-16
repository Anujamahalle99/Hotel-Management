import mongoose from 'mongoose';
import { getCollection, checkMongo } from '../config/db.js';

const bookingSchema = new mongoose.Schema({
  user: { type: String, required: true }, // Store user ID
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  date: { type: String, required: true }, // 'YYYY-MM-DD'
  timeSlot: { type: String, required: true }, // e.g. '12:00 PM - 2:00 PM'
  guests: { type: Number, required: true },
  tableNumber: { type: String, default: 'Unassigned' },
  status: { type: String, default: 'Pending', enum: ['Pending', 'Confirmed', 'Cancelled'] }
}, { timestamps: true });

const MongooseBooking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
const jsonStore = getCollection('bookings');

const BookingModel = {
  find: async (query = {}) => {
    if (checkMongo()) return MongooseBooking.find(query).sort({ createdAt: -1 });
    const results = await jsonStore.find(query);
    return results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  findOne: async (query = {}) => {
    if (checkMongo()) return MongooseBooking.findOne(query);
    return jsonStore.findOne(query);
  },
  findById: async (id) => {
    if (checkMongo()) return MongooseBooking.findById(id);
    return jsonStore.findById(id);
  },
  create: async (data) => {
    if (checkMongo()) {
      const booking = new MongooseBooking(data);
      return booking.save();
    }
    return jsonStore.create(data);
  },
  findByIdAndUpdate: async (id, data, options = {}) => {
    if (checkMongo()) return MongooseBooking.findByIdAndUpdate(id, data, { new: true, ...options });
    return jsonStore.findByIdAndUpdate(id, data, options);
  },
  findByIdAndDelete: async (id) => {
    if (checkMongo()) return MongooseBooking.findByIdAndDelete(id);
    return jsonStore.findByIdAndDelete(id);
  }
};

export default BookingModel;
