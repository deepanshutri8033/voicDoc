import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import User from './models/User.js';

dotenv.config();

const debug = async () => {
  let log = '--- USERS ---\n';
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const users = await User.find({}).select('name role supervisorId supervisorName');
    users.forEach(u => {
      log += `[${u.role}] ${u.name} (id: ${u._id}) supervisorId: ${u.supervisorId} (${u.supervisorName})\n`;
    });
    log += '-------------\n';
    fs.writeFileSync('db_check.txt', log);
    process.exit(0);
  } catch (err) {
    fs.writeFileSync('db_check_error.txt', err.stack);
    process.exit(1);
  }
};

debug();
