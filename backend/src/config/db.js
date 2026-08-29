import mongoose from 'mongoose';
import { seedDatabase } from './seedData.js';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/civic_fix_24h';
  
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500, // Quick timeout if no local mongo
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    await seedDatabase();
    return true;
  } catch (error) {
    console.warn(`⚠️ Local MongoDB not detected (${error.message}).`);
    console.log(`ℹ️ Falling back to In-Memory / Hybrid Mock Store for zero-setup demo.`);
    return false;
  }
};
