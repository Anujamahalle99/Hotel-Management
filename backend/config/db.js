import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let isUsingMongoDB = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    console.log('\x1b[33m%s\x1b[0m', '⚠️ No MONGO_URI specified in environment variables.');
    console.log('\x1b[36m%s\x1b[0m', 'ℹ️ Running in JSON file database mode. All data will be saved locally in backend/data/');
    return false;
  }

  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000 // 3 seconds timeout
    });
    console.log('\x1b[32m%s\x1b[0m', '🚀 Connected to MongoDB successfully.');
    isUsingMongoDB = true;
    return true;
  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', `❌ MongoDB connection failed: ${error.message}`);
    console.log('\x1b[36m%s\x1b[0m', 'ℹ️ Falling back to JSON file database mode.');
    isUsingMongoDB = false;
    return false;
  }
};

// Generic JSON store wrapper
class JSONDatabase {
  constructor(collectionName) {
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  read() {
    try {
      const data = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`Error reading ${this.filePath}:`, error);
      return [];
    }
  }

  write(data) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error(`Error writing ${this.filePath}:`, error);
    }
  }

  async find(query = {}) {
    let items = this.read();
    
    // Simple filter
    return items.filter(item => {
      for (const key in query) {
        if (query[key] !== undefined) {
          if (query[key] && typeof query[key] === 'object' && query[key].$regex) {
            const regex = new RegExp(query[key].$regex, 'i');
            if (!regex.test(item[key])) return false;
          } else if (item[key] !== query[key]) {
            return false;
          }
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const items = await this.find(query);
    return items.length > 0 ? items[0] : null;
  }

  async findById(id) {
    const items = this.read();
    return items.find(item => item._id === id || item.id === id) || null;
  }

  async create(data) {
    const items = this.read();
    const newItem = {
      _id: Math.random().toString(36).substring(2, 11) + Date.now().toString(36),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    items.push(newItem);
    this.write(items);
    return newItem;
  }

  async findByIdAndUpdate(id, data, options = {}) {
    const items = this.read();
    const index = items.findIndex(item => item._id === id || item.id === id);
    if (index === -1) return null;

    items[index] = {
      ...items[index],
      ...data,
      updatedAt: new Date().toISOString()
    };
    this.write(items);
    return items[index];
  }

  async findByIdAndDelete(id) {
    const items = this.read();
    const index = items.findIndex(item => item._id === id || item.id === id);
    if (index === -1) return null;

    const deleted = items.splice(index, 1);
    this.write(items);
    return deleted[0];
  }
}

export const getCollection = (collectionName) => {
  return new JSONDatabase(collectionName);
};

export const checkMongo = () => isUsingMongoDB;
