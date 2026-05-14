const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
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
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      enum: ['Music', 'Comedy', 'Sports', 'Theatre', 'Workshop', 'Other'],
      default: 'Other',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    
    // ─── OWNERSHIP & ORGANIZATION (Multi-tenant architecture) ────────────────────
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      // Optional for backward compatibility with existing events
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
      default: 'approved', // Default to approved for backward compatibility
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
      default: true, // Default to published for backward compatibility
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
eventSchema.index({ title: 1 });
eventSchema.index({ date: -1 });
eventSchema.index({ location: 1 });
eventSchema.index({ isActive: 1 });
// NEW: Multi-tenant indexes
eventSchema.index({ organization: 1, isActive: 1 });
eventSchema.index({ organization: 1, date: -1 });
eventSchema.index({ organization: 1, moderationStatus: 1 });
eventSchema.index({ moderationStatus: 1, createdAt: -1 });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
