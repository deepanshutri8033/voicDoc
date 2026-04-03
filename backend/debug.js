import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const debug = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('--- USERS ---');
    const users = await User.find({}).select('name role supervisorId supervisorName');
    users.forEach(u => {
      console.log(`[${u.role}] ${u.name} (id: ${u._id}) supervisorId: ${u.supervisorId} (${u.supervisorName})`);
    });
    console.log('-------------');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

debug();
