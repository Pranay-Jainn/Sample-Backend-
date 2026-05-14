const mongoose = require('mongoose');

const partnerRequestSchema = new mongoose.Schema(
  {
    // User who submitted the request
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    // ─── ORGANIZATION INFO (NEW - Multi-tenant architecture) ─────────────────────
    organizationName: {
      type: String,
      trim: true,
      // Name for the organization to be created
    },
    organizationSlug: {
      type: String,
      trim: true,
      lowercase: true,
      // Auto-generated slug for organization
    },
    businessType: {
      type: String,
      enum: ['individual', 'company', 'partnership', 'trust', 'other'],
      // Business entity type
    },
    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      // GST registration number
    },
    panNumber: {
      type: String,
      trim: true,
      uppercase: true,
      // PAN card number
    },
    businessAddress: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true, default: 'India' },
      pincode: { type: String, trim: true },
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
    
    // Assigned admin type (if approved) - OLD SYSTEM
    assignedAdminType: {
      type: String,
      enum: ['movie_admin', 'event_admin', 'dining_admin', 'play_admin', 'sport_admin', 'activity_admin', 'super_admin'],
    },
    
    // ─── NEW ORGANIZATION SYSTEM ─────────────────────────────────────────────────
    createdOrganization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      // Organization created after approval
    },
    assignedRole: {
      type: String,
      enum: ['ORGANIZATION_OWNER', 'ORGANIZATION_MANAGER', 'EVENT_MANAGER', 'CONTENT_MANAGER', 'SUPPORT_STAFF'],
      // Role assigned in the organization (typically ORGANIZATION_OWNER)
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
// NEW: Organization tracking
partnerRequestSchema.index({ createdOrganization: 1 });
partnerRequestSchema.index({ organizationName: 1 });

const PartnerRequest = mongoose.model('PartnerRequest', partnerRequestSchema);

module.exports = PartnerRequest;
