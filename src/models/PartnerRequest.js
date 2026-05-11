const mongoose = require('mongoose');

const partnerRequestSchema = new mongoose.Schema(
  {
    // User who submitted the request
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    // Basic Event Details
    eventName: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      enum: ['movie', 'play', 'concert', 'sports', 'workshop', 'dining', 'activity', 'other'],
    },
    
    // Common fields (used by most types)
    venue: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    date: {
      type: Date,
    },
    description: {
      type: String,
      trim: true,
    },
    
    // Contact Information
    contactName: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required'],
      trim: true,
      lowercase: true,
    },
    contactPhone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
    },
    
    // Dynamic fields - stored as flexible object to accommodate different event types
    // This allows each event type to have its own specific fields
    additionalData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    
    // Request Status
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    
    // Admin who reviewed the request
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    reviewNotes: {
      type: String,
      trim: true,
    },
    
    // Assigned admin type (if approved)
    assignedAdminType: {
      type: String,
      enum: ['movie_admin', 'event_admin', 'dining_admin', 'play_admin', 'sport_admin', 'activity_admin', 'super_admin'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
partnerRequestSchema.index({ userId: 1 });
partnerRequestSchema.index({ status: 1 });
partnerRequestSchema.index({ createdAt: -1 });

const PartnerRequest = mongoose.model('PartnerRequest', partnerRequestSchema);

module.exports = PartnerRequest;
