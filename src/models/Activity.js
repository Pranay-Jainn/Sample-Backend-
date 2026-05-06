const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  duration: {
    type: String,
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
  price: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Adventure', 'Water Sports', 'Trekking', 'Air Safaris', 'Camping', 'Sightseeing']
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Easy', 'Moderate', 'Hard', 'Extreme']
  },
  badge: {
    type: String,
    enum: ['Must Try', 'Bestseller', 'Romantic', 'Trending', 'Popular Trek', null]
  },
  includes: [{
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
activitySchema.index({ city: 1, category: 1, difficulty: 1, isActive: 1 });
activitySchema.index({ title: 'text', location: 'text' });

module.exports = mongoose.model('Activity', activitySchema);
