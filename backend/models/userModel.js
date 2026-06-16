import mongoose from 'mongoose';
import { getCollection, checkMongo } from '../config/db.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' }, // 'user' or 'admin'
  phone: { type: String, default: '' },
  address: { type: String, default: '' }
}, { timestamps: true });

const MongooseUser = mongoose.models.User || mongoose.model('User', userSchema);
const jsonStore = getCollection('users');

const UserModel = {
  find: async (query = {}) => {
    if (checkMongo()) return MongooseUser.find(query);
    return jsonStore.find(query);
  },
  findOne: async (query = {}) => {
    if (checkMongo()) return MongooseUser.findOne(query);
    return jsonStore.findOne(query);
  },
  findById: async (id) => {
    if (checkMongo()) return MongooseUser.findById(id);
    return jsonStore.findById(id);
  },
  create: async (data) => {
    if (checkMongo()) {
      const user = new MongooseUser(data);
      return user.save();
    }
    return jsonStore.create(data);
  },
  findByIdAndUpdate: async (id, data, options = {}) => {
    if (checkMongo()) return MongooseUser.findByIdAndUpdate(id, data, { new: true, ...options });
    return jsonStore.findByIdAndUpdate(id, data, options);
  },
  findByIdAndDelete: async (id) => {
    if (checkMongo()) return MongooseUser.findByIdAndDelete(id);
    return jsonStore.findByIdAndDelete(id);
  }
};

export default UserModel;
