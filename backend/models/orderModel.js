import mongoose from 'mongoose';
import { getCollection, checkMongo } from '../config/db.js';

const orderSchema = new mongoose.Schema({
  user: { type: String, required: true }, // Store user ID
  userName: { type: String, required: true },
  items: [{
    foodId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true }
  }],
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, required: true, enum: ['Card', 'UPI', 'COD'] },
  paymentStatus: { type: String, default: 'Pending', enum: ['Pending', 'Paid', 'Failed'] },
  orderStatus: { type: String, default: 'Placed', enum: ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'] },
  shippingAddress: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    zip: { type: String, required: true }
  },
  trackingNumber: { type: String, required: true },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

const MongooseOrder = mongoose.models.Order || mongoose.model('Order', orderSchema);
const jsonStore = getCollection('orders');

const OrderModel = {
  find: async (query = {}) => {
    if (checkMongo()) return MongooseOrder.find(query).sort({ createdAt: -1 });
    const results = await jsonStore.find(query);
    return results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  findOne: async (query = {}) => {
    if (checkMongo()) return MongooseOrder.findOne(query);
    return jsonStore.findOne(query);
  },
  findById: async (id) => {
    if (checkMongo()) return MongooseOrder.findById(id);
    return jsonStore.findById(id);
  },
  create: async (data) => {
    if (checkMongo()) {
      const order = new MongooseOrder(data);
      return order.save();
    }
    return jsonStore.create(data);
  },
  findByIdAndUpdate: async (id, data, options = {}) => {
    if (checkMongo()) return MongooseOrder.findByIdAndUpdate(id, data, { new: true, ...options });
    return jsonStore.findByIdAndUpdate(id, data, options);
  },
  findByIdAndDelete: async (id) => {
    if (checkMongo()) return MongooseOrder.findByIdAndDelete(id);
    return jsonStore.findByIdAndDelete(id);
  }
};

export default OrderModel;
