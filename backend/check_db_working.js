import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const checkDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const userCount = await User.countDocuments();
        const ashaCount = await User.countDocuments({ role: 'asha' });
        const supervisorCount = await User.countDocuments({ role: 'supervisor' });
        
        console.log('✅ DB CONNECTION: SUCCESS');
        console.log(`📊 TOTAL USERS: ${userCount}`);
        console.log(`👩‍⚕️ ASHA WORKERS: ${ashaCount}`);
        console.log(`👷 SUPERVISORS: ${supervisorCount}`);
        
        const recent = await User.find().sort({ createdAt: -1 }).limit(3).select('name role email supervisorName');
        console.log('\n🆕 RECENT SIGNUPS:');
        recent.forEach(u => console.log(` - ${u.name} [${u.role}] (Sup: ${u.supervisorName || 'Unassigned'})` || 'N/A'));
        
        await mongoose.disconnect();
    } catch (err) {
        console.error('❌ DB CONNECTION: FAILED');
        console.error(err.message);
    }
};

checkDB();
