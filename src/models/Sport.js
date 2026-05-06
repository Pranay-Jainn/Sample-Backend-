const mongoose = require('mongoose');

const sportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Cricket', 'Football', 'Kabaddi', 'Badminton', 'Tennis', 'Racing', 'Wrestling', 'Other']
  },
  capacity: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviews: {
    type: Number,
    default: 0
  },
  badge: {
    type: String,
    enum: ['Hot', 'Trending', 'Selling Fast', 'Premium', null]
  },
  tags: [{
    type: String
  }],
  city: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better query performance
sportSchema.index({ city: 1, category: 1, isActive: 1 });
sportSchema.index({ title: 'text', location: 'text' });

module.exports = mongoose.model('Sport', sportSchema);
