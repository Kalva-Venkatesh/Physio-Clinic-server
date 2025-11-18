import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  service: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['Home Visit', 'Clinic Visit'],
  },
  date: {
    type: String, // Storing as string YYYY-MM-DD for simplicity
    required: true,
  },
  time: {
    type: String, // Storing as string HH:MM
    required: true,
  },
  address: { // Only for Home Visit
    type: String,
  },
  status: {
    type: String,
    required: true,
    enum: ['Upcoming', 'Completed', 'Cancelled'],
    default: 'Upcoming',
  },
  doctorArrivalDelay: {
    type: String, // e.g., "15 minutes"
  },
}, {
  timestamps: true,
});

const Appointment = mongoose.model('Appointment', appointmentSchema);

export default Appointment;