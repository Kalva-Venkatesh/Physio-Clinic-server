import express from 'express';
import { createFeedback, getAllFeedback } from '../controllers/feedbackController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// protect middleware ensures only logged-in users can leave feedback
router.route('/').post(protect, createFeedback).get(getAllFeedback);

export default router;