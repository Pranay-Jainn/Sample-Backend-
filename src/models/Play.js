const mongoose = require('mongoose');

const playSchema = new mongoose.Schema({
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
  genre: {
    type: String,
    required: true,
    enum: ['Drama', 'Comedy', 'Musical', 'Classic', 'Thriller', 'Historical', 'Mystery', 'Fantasy', 'Crime']
  },
  badge: {
    type: String,
    enum: ['Must Watch', 'Selling Fast', 'Critics Choice', 'Trending', 'Hot', null]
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
playSchema.index({ city: 1, genre: 1, isActive: 1 });
playSchema.index({ title: 'text', location: 'text' });

module.exports = mongoose.model('Play', playSchema);
