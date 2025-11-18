import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import connectDB from '../config/db.js';
import Feedback from '../models/Feedback.js';
import Service from '../models/Service.js'; // Import Service model

dotenv.config();

connectDB();

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin@171',
    role: 'admin',
    phone: '111-222-3333'
  }
];

const sampleServices = [
  { name: 'Sports Injury Rehabilitation', description: 'Specialized care to help athletes recover from injuries and return to peak performance.', iconName: 'SportsIcon' },
  { name: 'Post-Operative Care', description: 'Structured rehabilitation programs to ensure a smooth and speedy recovery after surgery.', iconName: 'PostOpIcon' },
  { name: 'Manual Therapy', description: 'Hands-on techniques to treat musculoskeletal pain and disability.', iconName: 'ManualTherapyIcon' },
  { name: 'Chronic Pain Management', description: 'Holistic approaches to manage long-term pain and improve quality of life.', iconName: 'PainManagementIcon' },
  { name: 'General Consultation', description: 'Comprehensive assessment and expert advice for any musculoskeletal concerns.', iconName: 'ConsultationIcon' },
];

const importData = async () => {
  try {
    // Clear existing data
    await Appointment.deleteMany();
    await Feedback.deleteMany();
    await User.deleteMany();
    await Service.deleteMany();
    
    console.log('Cleared existing data.');

    // Create Services
    await Service.insertMany(sampleServices);
    console.log('Services created.');

    // --- SECURITY FIX: Create users one by one to trigger password hashing ---
    const createdUsers = [];
    for (const user of sampleUsers) {
      const createdUser = await User.create(user);
      createdUsers.push(createdUser);
    }
    console.log('Users created with hashed passwords.');
    // --- END FIX ---

    const adminUser = createdUsers.find(u => u.role === 'admin');
    
    const sampleAppointments = [
      {
        user: adminUser._id,
        service: 'General Consultation',
        type: 'Home Visit',
        address: '123 Admin Lane, Tech City',
        date: '2024-08-16',
        time: '11:00',
        status: 'Upcoming'
      },
    ];

    await Appointment.insertMany(sampleAppointments);
    console.log('Sample appointments created.');
    
    // No sample feedback to create as other users are removed.

    console.log('Data Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Appointment.deleteMany();
    await Feedback.deleteMany();
    await User.deleteMany();
    await Service.deleteMany();

    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}