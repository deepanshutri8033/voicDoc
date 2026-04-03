import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Alert from '../models/Alert.js';
import Notification from '../models/Notification.js';
import Vaccination from '../models/Vaccination.js';

// Load env vars
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const seedData = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ Connected to MongoDB: ${conn.connection.host}`);

    // 1. Clear existing data
    console.log('🗑️ Clearing existing data...');
    await User.deleteMany();
    await Patient.deleteMany();
    await Alert.deleteMany();
    await Notification.deleteMany();
    await Vaccination.deleteMany();

    // 2. Create Supervisor
    console.log('👷 Creating Supervisor...');
    const supervisor = await User.create({
      name: 'Rajesh Kumar',
      email: 'supervisor@example.com',
      password: 'password123',
      role: 'supervisor',
      phone: '+91 91234 56789',
      phcName: 'PHC Rampur'
    });

    // 3. Create ASHA Worker mapped to Supervisor
    console.log('👤 Creating ASHA worker...');
    const asha = await User.create({
      name: 'Anjali Sharma',
      email: 'anjali@example.com',
      password: 'password123',
      role: 'asha',
      phone: '+91 98765 43210',
      village: 'Rampur',
      district: 'Lucknow',
      state: 'Uttar Pradesh',
      phcName: 'PHC Rampur',
      supervisorId: supervisor._id
    });

    // 4. Create Doctor
    console.log('👨‍⚕️ Creating Doctor...');
    const doctor = await User.create({
      name: 'Dr. Sharma',
      email: 'sharma@example.com',
      password: 'password123',
      role: 'doctor',
      phone: '+91 99887 76655',
      phcName: 'PHC Rampur'
    });

    // 5. Create Citizen User
    console.log('🏘️ Creating Citizen...');
    const citizen = await User.create({
      name: 'Deepanshu',
      email: 'citizen@example.com',
      password: 'password123',
      role: 'citizen',
      phone: '+91 88888 77777',
      village: 'Rampur'
    });

    // 5. Create Clinical Patient Records
    console.log('📋 Creating clinical records...');
    const patients = await Patient.insertMany([
      {
        name: 'Sunita ke bacche',
        age: '8 months',
        gender: 'male',
        village: 'Rampur',
        conditions: ['Malnutrition', 'Fever'],
        severity: 'high',
        isHighRisk: true,
        assignedASHA: asha._id,
        assignedDoctor: doctor._id,
        location: { lat: 26.8467, lng: 80.9462 },
        vitals: { temperature: '102°F', weight: '5.2 kg' },
        symptoms: ['Fever', 'Low weight', 'Not eating']
      },
      {
        name: 'Deepanshu', // Matches the citizen user
        age: '28 years',
        gender: 'male',
        village: 'Rampur',
        phone: '+91 88888 77777',
        conditions: [],
        severity: 'low',
        isHighRisk: false,
        assignedASHA: asha._id,
        vitals: { temperature: '98.6°F', weight: '72 kg', bloodPressure: '120/80', heartRate: '72' },
        visits: [
          {
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
            notes: 'Routine health checkup. All vitals normal.',
            severity: 'low',
            vitals: { temperature: '98.6°F', weight: '72 kg', bloodPressure: '120/80', heartRate: '72' },
            recordedBy: asha._id
          }
        ]
      },
      {
        name: 'Radha Devi',
        age: '24 years',
        gender: 'female',
        village: 'Rampur',
        conditions: ['Pregnancy'],
        severity: 'medium',
        isHighRisk: false,
        assignedASHA: asha._id,
        location: { lat: 26.8512, lng: 80.9501 },
        vitals: { bloodPressure: '130/85' }
      }
    ]);

    // 6. Create Vaccinations for Citizen
    console.log('💉 Creating vaccinations...');
    await Vaccination.insertMany([
      {
        patient: citizen._id,
        vaccineName: 'TT Vaccine',
        dose: 'Dose 2',
        dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days later
        location: 'PHC Rampur',
        status: 'upcoming'
      },
      {
        patient: citizen._id,
        vaccineName: 'Hepatitis B',
        dose: 'Dose 1',
        dueDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        location: 'PHC Rampur',
        status: 'completed',
        completedDate: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000)
      }
    ]);

    // 7. Create Alerts
    console.log('🚨 Creating alerts...');
    await Alert.create({
      patient: patients[0]._id,
      type: 'risk',
      severity: 'high',
      message: 'Fever + Malnutrition detected in infant',
      recommendation: 'Refer to PHC for screening within 24 hours',
      symptoms: ['Fever', 'Low weight'],
      createdBy: asha._id,
      assignedDoctor: doctor._id,
      status: 'pending'
    });

    // 8. Create Notifications
    console.log('🔔 Creating notifications...');
    await Notification.create({
      user: asha._id,
      type: 'alert',
      title: 'Emergency Alert Sent',
      message: 'Alert for Sunita ka Baccha sent to Dr. Sharma',
      read: false,
      relatedPatient: patients[0]._id
    });

    console.log('🎉 Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error(`❌ Seeding failed: ${err.message}`);
    process.exit(1);
  }
};

seedData();
