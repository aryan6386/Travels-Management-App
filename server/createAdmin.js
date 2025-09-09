import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection failed', err);
    process.exit(1);
  }
};

const createAdmin = async () => {
  await connectDB();

  const existingAdmin = await User.findOne({ username: 'admin' });
  if (existingAdmin) {
    console.log('⚠️ Admin already exists.');
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash('admin123', 10);

  const newAdmin = new User({
    username: 'admin',
    password: hashedPassword,
  });

  await newAdmin.save();
  console.log('✅ Admin created successfully');
  process.exit(0);
};

createAdmin();
