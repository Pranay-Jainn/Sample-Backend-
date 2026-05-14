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
sportSchema.index({ city: 1, category: 1, isActive: 1 });
sportSchema.index({ title: 'text', location: 'text' });
// NEW: Multi-tenant indexes
sportSchema.index({ organization: 1, isActive: 1 });
sportSchema.index({ organization: 1, createdAt: -1 });
sportSchema.index({ organization: 1, moderationStatus: 1 });
sportSchema.index({ moderationStatus: 1, createdAt: -1 });

module.exports = mongoose.model('Sport', sportSchema);
