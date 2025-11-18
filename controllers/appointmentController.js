import Appointment from '../models/Appointment.js';

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private
const createAppointment = async (req, res) => {
  const { service, type, date, time, address } = req.body;

  if (!service || !type || !date || !time) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }
  
  if (type === 'Home Visit' && !address) {
     return res.status(400).json({ message: 'Address is required for home visits' });
  }

  try {
    // --- ADDED: Check for booking conflict before creating ---
    const existingAppointment = await Appointment.findOne({ date, time, status: { $ne: 'Cancelled' } });
    if (existingAppointment) {
        return res.status(400).json({ message: 'This time slot has just been booked. Please select another time.' });
    }
    // --- END of addition ---

    const appointment = new Appointment({
      user: req.user._id,
      service,
      type,
      date,
      time,
      address: type === 'Home Visit' ? address : undefined,
    });

    const createdAppointment = await appointment.save();
    res.status(201).json(createdAppointment);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get logged in user appointments
// @route   GET /api/appointments
// @access  Private
const getUserAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ user: req.user._id }).sort({ date: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all appointments
// @route   GET /api/appointments/all
// @access  Private/Admin
const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({}).populate('user', 'name email').sort({ date: -1 });
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update an appointment (e.g., cancel, update delay)
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res) => {
  const { status, doctorArrivalDelay } = req.body;

  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const isOwner = appointment.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    // User must be either the owner or an admin to proceed
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to modify this resource' });
    }

    // --- Handle updates by an Admin ---
    if (isAdmin) {
      if (status) {
        appointment.status = status;
      }
      // Allows an admin to set the delay to a value or clear it with an empty string.
      if (doctorArrivalDelay !== undefined) {
        appointment.doctorArrivalDelay = doctorArrivalDelay;
      }
    } 
    // --- Handle updates by the Owner (a regular user) ---
    else if (isOwner) {
      // A user is only permitted to cancel their own upcoming appointment.
      if (status && status === 'Cancelled' && appointment.status === 'Upcoming') {
        appointment.status = status;
      } else if (status) {
        // If a user tries to set any other status (e.g., 'Completed'), it's forbidden.
        return res.status(403).json({ message: 'You are not authorized to make this status change.' });
      }
      
      // A regular user is never allowed to update the arrival delay.
      if (doctorArrivalDelay !== undefined) {
        return res.status(403).json({ message: 'You are not authorized to update the arrival delay.' });
      }
    }

    const updatedAppointment = await appointment.save();
    res.json(updatedAppointment);

  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};


// @desc    Get available time slots for a specific date
// @route   GET /api/appointments/slots
// @access  Private
const getAvailableTimeSlots = async (req, res) => {
    const { date } = req.query;
    if (!date) {
        return res.status(400).json({ message: 'Date query parameter is required' });
    }
    try {
        const allSlots = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
        const bookedAppointments = await Appointment.find({ date, status: { $ne: 'Cancelled' } });
        const bookedSlots = bookedAppointments.map(appt => appt.time);
        const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));
        res.json(availableSlots);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
}


export { createAppointment, getUserAppointments, getAllAppointments, updateAppointment, getAvailableTimeSlots };