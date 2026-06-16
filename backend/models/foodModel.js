import mongoose from 'mongoose';
import { getCollection, checkMongo } from '../config/db.js';

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  category: { type: String, required: true, enum: ['Starter', 'Main Course', 'Dessert', 'Beverages'] },
  available: { type: Boolean, default: true }
}, { timestamps: true });

const MongooseFood = mongoose.models.Food || mongoose.model('Food', foodSchema);
const jsonStore = getCollection('food');

const FoodModel = {
  find: async (query = {}) => {
    if (checkMongo()) return MongooseFood.find(query);
    return jsonStore.find(query);
  },
  findOne: async (query = {}) => {
    if (checkMongo()) return MongooseFood.findOne(query);
    return jsonStore.findOne(query);
  },
  findById: async (id) => {
    if (checkMongo()) return MongooseFood.findById(id);
    return jsonStore.findById(id);
  },
  create: async (data) => {
    if (checkMongo()) {
      const food = new MongooseFood(data);
      return food.save();
    }
    return jsonStore.create(data);
  },
  findByIdAndUpdate: async (id, data, options = {}) => {
    if (checkMongo()) return MongooseFood.findByIdAndUpdate(id, data, { new: true, ...options });
    return jsonStore.findByIdAndUpdate(id, data, options);
  },
  findByIdAndDelete: async (id) => {
    if (checkMongo()) return MongooseFood.findByIdAndDelete(id);
    return jsonStore.findByIdAndDelete(id);
  }
};

export default FoodModel;
