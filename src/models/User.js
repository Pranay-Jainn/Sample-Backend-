const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Don't return password by default
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[1-9]\d{1,14}$/, 'Please provide a valid phone number'],
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    
    // ─── OLD ADMIN SYSTEM (DEPRECATED - Keep for backward compatibility) ────────
    adminType: {
      type: String,
      enum: ['super_admin', 'movie_admin', 'event_admin', 'dining_admin', 'play_admin', 'sport_admin', 'activity_admin'],
      // Don't require on existing documents, only validate on new admin signups
      validate: {
        validator: function(value) {
          // If role is admin and this is a new document, adminType is required
          if (this.role === 'admin' && this.isNew && !value) {
            return false;
          }
          return true;
        },
        message: 'Admin type is required for admin users'
      }
    },
    isAdminVerified: {
      type: Boolean,
      default: false,
    },
    
    // ─── NEW ORGANIZATION SYSTEM (Multi-tenant architecture) ────────────────────
    currentOrganization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      // Nullable - users without organizations are regular users
      // Users with organizations are organization members
      index: true,
    },
    
    // ─── Activity Tracking ──────────────────────────────────────────────────────
    lastLoginAt: {
      type: Date,
    },
    loginCount: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: String,
      select: false,
    },
    otpExpiry: {
      type: Date,
      select: false,
    },
    otpType: {
      type: String,
      enum: ['signup', 'login', 'password-reset'],
      select: false,
    },
    otpLastSentAt: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Pre-save Hook: Hash Password ─────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// ─── Instance Method: Compare Password ────────────────────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// ─── Instance Method: Validate OTP ────────────────────────────────────────────
userSchema.methods.isOtpValid = function (candidateOtp) {
  if (!this.otp || !this.otpExpiry) return false;
  if (this.otp !== candidateOtp) return false;
  if (new Date() > this.otpExpiry) return false;
  return true;
};

// ─── Instance Method: Update Login Activity ───────────────────────────────────
userSchema.methods.updateLoginActivity = async function () {
  this.lastLoginAt = new Date();
  this.loginCount = (this.loginCount || 0) + 1;
  return await this.save();
};

// ─── Instance Method: Check Organization Membership ───────────────────────────
userSchema.methods.hasOrganization = function () {
  return !!this.currentOrganization;
};

// ─── Instance Method: Is Super Admin ──────────────────────────────────────────
userSchema.methods.isSuperAdmin = function () {
  return this.role === 'admin' && this.adminType === 'super_admin';
};

// ─── Indexes ──────────────────────────────────────────────────────────────────
// unique: true on email field already creates an index.
userSchema.index({ currentOrganization: 1 }); // Query users by organization
userSchema.index({ role: 1, isAdminVerified: 1 }); // Query verified admins

const User = mongoose.model('User', userSchema);

module.exports = User;
