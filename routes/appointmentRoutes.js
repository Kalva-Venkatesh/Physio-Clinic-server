import express from 'express';
import {
  createAppointment,
  getUserAppointments,
  getAllAppointments,
  updateAppointment,
  getAvailableTimeSlots
} from '../controllers/appointmentController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Routes for creating appointments and fetching for the logged-in user
router.route('/')
  .post(protect, createAppointment)
  .get(protect, getUserAppointments);

// Route for getting available time slots
router.get('/slots', protect, getAvailableTimeSlots);

// Admin route to get all appointments. IMPORTANT: This must be defined before the '/:id' route.
router.get('/all', protect, admin, getAllAppointments);

// Routes for a specific appointment (e.g., updating). User must be owner or admin.
router.route('/:id')
  .put(protect, updateAppointment);

export default router;
