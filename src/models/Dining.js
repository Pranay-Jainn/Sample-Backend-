const mongoose = require('mongoose');

const diningSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Restaurant name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    image: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    cuisine: {
      type: String,
      enum: ['Indian', 'Chinese', 'Italian', 'Mexican', 'Continental', 'Fast Food', 'Cafe', 'Japanese', 'Thai', 'Other'],
      default: 'Other',
    },
    priceRange: {
      type: String,
      enum: ['$', '$$', '$$$', '$$$$'],
      default: '$$',
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    openingHours: {
      type: String,
      trim: true,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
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
      required: true,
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
    },
  },
  {
    timestamps: true,
  }
);

diningSchema.index({ name: 1 });
diningSchema.index({ cuisine: 1 });
diningSchema.index({ location: 1 });
diningSchema.index({ isActive: 1 });
// NEW: Multi-tenant indexes
diningSchema.index({ organization: 1, isActive: 1 });
diningSchema.index({ organization: 1, createdAt: -1 });
diningSchema.index({ organization: 1, moderationStatus: 1 });
diningSchema.index({ moderationStatus: 1, createdAt: -1 });

const Dining = mongoose.model('Dining', diningSchema);

module.exports = Dining;
