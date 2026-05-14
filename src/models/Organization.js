const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema(
  {
    // ─── Basic Info ───────────────────────────────────────────────────────────
    name: {
      type: String,
      required: [true, 'Organization name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Organization slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    logo: {
      type: String,
      trim: true,
    },

    // ─── Business Details ─────────────────────────────────────────────────────
    businessType: {
      type: String,
      enum: ['individual', 'company', 'partnership', 'trust', 'other'],
      default: 'individual',
    },
    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST number format'],
    },
    panNumber: {
      type: String,
      trim: true,
      uppercase: true,
      match: [/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN number format'],
    },
    businessAddress: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true, default: 'India' },
      pincode: { type: String, trim: true },
    },

    // ─── Contact ──────────────────────────────────────────────────────────────
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    contactPhone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
      match: [/^\+?[1-9]\d{1,14}$/, 'Please provide a valid phone number'],
    },
    website: {
      type: String,
      trim: true,
    },

    // ─── Status & Trust ───────────────────────────────────────────────────────
    status: {
      type: String,
      enum: ['pending', 'verified', 'trusted', 'suspended', 'rejected'],
      default: 'pending',
      index: true,
    },
    trustLevel: {
      type: String,
      enum: ['new', 'verified', 'trusted', 'premium'],
      default: 'new',
    },
    verifiedAt: {
      type: Date,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    suspendedAt: {
      type: Date,
    },
    suspendedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    suspensionReason: {
      type: String,
      trim: true,
    },

    // ─── Settings ─────────────────────────────────────────────────────────────
    autoPublish: {
      type: Boolean,
      default: false,
      // Only trusted organizations can auto-publish without moderation
    },
    requiresModeration: {
      type: Boolean,
      default: true,
      // New organizations require moderation by default
    },

    // ─── Subscription (Future Use) ────────────────────────────────────────────
    subscriptionTier: {
      type: String,
      enum: ['free', 'basic', 'pro', 'enterprise'],
      default: 'free',
    },
    subscriptionStatus: {
      type: String,
      enum: ['active', 'inactive', 'trial', 'expired'],
      default: 'trial',
    },
    subscriptionExpiresAt: {
      type: Date,
    },

    // ─── Financial (Future Use) ───────────────────────────────────────────────
    commissionRate: {
      type: Number,
      min: [0, 'Commission rate cannot be negative'],
      max: [100, 'Commission rate cannot exceed 100%'],
      default: 10, // 10% default commission
    },
    payoutDetails: {
      bankName: { type: String, trim: true },
      accountNumber: { type: String, trim: true },
      ifscCode: { type: String, trim: true, uppercase: true },
      upiId: { type: String, trim: true },
    },

    // ─── Ownership ────────────────────────────────────────────────────────────
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organization owner is required'],
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator is required'],
    },

    // ─── Metadata ─────────────────────────────────────────────────────────────
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
// Unique slug for organization URLs
organizationSchema.index({ slug: 1 }, { unique: true });

// Query organizations by owner
organizationSchema.index({ owner: 1 });

// Query organizations by status (for admin panel)
organizationSchema.index({ status: 1 });

// Query active organizations
organizationSchema.index({ isActive: 1, status: 1 });

// Compound index for searching
organizationSchema.index({ name: 'text', description: 'text' });

// ─── Virtual Fields ───────────────────────────────────────────────────────────
organizationSchema.virtual('isVerified').get(function () {
  return this.status === 'verified' || this.status === 'trusted';
});

organizationSchema.virtual('isSuspended').get(function () {
  return this.status === 'suspended';
});

organizationSchema.virtual('canAutoPublish').get(function () {
  return this.autoPublish && (this.trustLevel === 'trusted' || this.trustLevel === 'premium');
});

// ─── Instance Methods ─────────────────────────────────────────────────────────
organizationSchema.methods.verify = async function (verifiedBy) {
  this.status = 'verified';
  this.verifiedAt = new Date();
  this.verifiedBy = verifiedBy;
  return await this.save();
};

organizationSchema.methods.suspend = async function (suspendedBy, reason) {
  this.status = 'suspended';
  this.suspendedAt = new Date();
  this.suspendedBy = suspendedBy;
  this.suspensionReason = reason;
  return await this.save();
};

organizationSchema.methods.unsuspend = async function () {
  this.status = 'verified';
  this.suspendedAt = null;
  this.suspendedBy = null;
  this.suspensionReason = null;
  return await this.save();
};

organizationSchema.methods.upgradeTrust = async function (level) {
  const validLevels = ['new', 'verified', 'trusted', 'premium'];
  if (!validLevels.includes(level)) {
    throw new Error('Invalid trust level');
  }
  this.trustLevel = level;
  
  // Trusted and premium organizations can auto-publish
  if (level === 'trusted' || level === 'premium') {
    this.autoPublish = true;
    this.requiresModeration = false;
  }
  
  return await this.save();
};

// ─── Static Methods ───────────────────────────────────────────────────────────
organizationSchema.statics.generateSlug = async function (name) {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  
  let slug = baseSlug;
  let counter = 1;
  
  // Ensure unique slug
  while (await this.findOne({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  
  return slug;
};

// ─── Pre-save Hook ────────────────────────────────────────────────────────────
organizationSchema.pre('save', async function (next) {
  // Auto-generate slug if not provided
  if (this.isNew && !this.slug) {
    this.slug = await this.constructor.generateSlug(this.name);
  }
  
  next();
});

const Organization = mongoose.model('Organization', organizationSchema);

module.exports = Organization;
