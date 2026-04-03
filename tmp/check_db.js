import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../backend/models/User.js';

dotenv.config({ path: '../backend/.env' });

const checkDB = async () => {
    try {
        console.log('Connecting to:', process.env.MONGODB_URI);
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');
        
        const userCount = await User.countDocuments();
        console.log(`📊 Total Users in DB: ${userCount}`);
        
        const users = await User.find().select('name email role supervisorId supervisorName').limit(5);
        console.log('👤 Recent Users:');
        users.forEach(u => console.log(` - ${u.name} (${u.role}) | Sup: ${u.supervisorName || u.supervisorId || 'None'}`));
        
        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error('❌ Connection Error:', err.message);
        process.exit(1);
    }
};

checkDB();
