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
  },
  
  // ─── OWNERSHIP & ORGANIZATION (Multi-tenant architecture) ────────────────────
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    index: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  
  // ─── MODERATION & PUBLISHING ─────────────────────────────────────────────────
  moderationStatus: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected'],
    default: 'approved',
    index: true,
  },
  moderatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  moderatedAt: {
    type: Date,
  },
  moderationNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'Moderation notes cannot exceed 500 characters'],
  },
  publishedAt: {
    type: Date,
  },
  isPublished: {
    type: Boolean,
    default: true,
  }
}, {
  timestamps: true
});

// Index for better query performance
activitySchema.index({ city: 1, category: 1, difficulty: 1, isActive: 1 });
activitySchema.index({ title: 'text', location: 'text' });
// NEW: Multi-tenant indexes
activitySchema.index({ organization: 1, isActive: 1 });
activitySchema.index({ organization: 1, createdAt: -1 });
activitySchema.index({ organization: 1, moderationStatus: 1 });
activitySchema.index({ moderationStatus: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
