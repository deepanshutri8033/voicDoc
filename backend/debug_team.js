import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const debugDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');

    const supervisors = await User.find({ role: 'supervisor' });
    console.log(`Found ${supervisors.length} supervisors:`);
    supervisors.forEach(s => console.log(`- ${s.name} (${s._id})`));

    const ashas = await User.find({ role: 'asha' });
    console.log(`\nFound ${ashas.length} ASHA workers:`);
    ashas.forEach(a => {
      console.log(`- ${a.name} (ID: ${a._id}, SupervisorID: ${a.supervisorId})`);
    });

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

debugDB();
