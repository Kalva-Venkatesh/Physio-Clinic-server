import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  iconName: {
    type: String, // e.g., 'SportsIcon', 'PostOpIcon'
    required: true,
  }
}, {
  timestamps: true,
});

const Service = mongoose.model('Service', serviceSchema);

export default Service;