import Feedback from '../models/Feedback.js';

// @desc    Create new feedback
// @route   POST /api/feedback
// @access  Private
const createFeedback = async (req, res) => {
  const { rating, comment } = req.body;

  if (!rating) {
    return res.status(400).json({ message: 'Rating is required' });
  }

  try {
    const feedback = new Feedback({
      user: req.user._id,
      rating,
      comment,
    });

    const createdFeedback = await feedback.save();
    res.status(201).json(createdFeedback);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all feedback
// @route   GET /api/feedback
// @access  Public
const getAllFeedback = async (req, res) => {
  try {
    // Fetch feedback and populate user's name. Sort by newest first.
    const feedback = await Feedback.find({})
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(feedback);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

export { createFeedback, getAllFeedback };