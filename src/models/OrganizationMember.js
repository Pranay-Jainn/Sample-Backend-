const mongoose = require('mongoose');

const organizationMemberSchema = new mongoose.Schema(
  {
    // ─── Core References ──────────────────────────────────────────────────────
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Organization is required'],
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },

    // ─── Role & Permissions ───────────────────────────────────────────────────
    role: {
      type: String,
      enum: [
        'ORGANIZATION_OWNER',
        'ORGANIZATION_MANAGER',
        'EVENT_MANAGER',
        'CONTENT_MANAGER',
        'SUPPORT_STAFF',
      ],
      required: [true, 'Role is required'],
      index: true,
    },

    // Granular permissions per resource
    // This allows fine-grained control beyond role-based defaults
    permissions: {
      movies: {
        type: [String],
        enum: ['read', 'create', 'update', 'delete'],
        default: [],
      },
      events: {
        type: [String],
        enum: ['read', 'create', 'update', 'delete'],
        default: [],
      },
      dining: {
        type: [String],
        enum: ['read', 'create', 'update', 'delete'],
        default: [],
      },
      plays: {
        type: [String],
        enum: ['read', 'create', 'update', 'delete'],
        default: [],
      },
      sports: {
        type: [String],
        enum: ['read', 'create', 'update', 'delete'],
        default: [],
      },
      activities: {
        type: [String],
        enum: ['read', 'create', 'update', 'delete'],
        default: [],
      },
      venues: {
        type: [String],
        enum: ['read', 'create', 'update', 'delete'],
        default: [],
      },
      showtimes: {
        type: [String],
        enum: ['read', 'create', 'update', 'delete'],
        default: [],
      },
      bookings: {
        type: [String],
        enum: ['read'],
        default: [],
      },
      analytics: {
        type: [String],
        enum: ['read'],
        default: [],
      },
      team: {
        type: [String],
        enum: ['read', 'invite', 'remove', 'update'],
        default: [],
      },
      settings: {
        type: [String],
        enum: ['read', 'update'],
        default: [],
      },
    },

    // ─── Invite System ────────────────────────────────────────────────────────
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Inviter is required'],
    },
    invitedAt: {
      type: Date,
      default: Date.now,
    },
    inviteToken: {
      type: String,
      // Used for email invitation acceptance
    },
    inviteExpiresAt: {
      type: Date,
      // Invites expire after 7 days by default
    },
    acceptedAt: {
      type: Date,
    },

    // ─── Status ───────────────────────────────────────────────────────────────
    status: {
      type: String,
      enum: ['pending', 'active', 'inactive', 'removed'],
      default: 'pending',
      index: true,
    },

    // ─── Metadata ─────────────────────────────────────────────────────────────
    joinedAt: {
      type: Date,
    },
    lastActiveAt: {
      type: Date,
    },
    removedAt: {
      type: Date,
    },
    removedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    removalReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
// Compound unique index: one user can only have one membership per organization
organizationMemberSchema.index({ organization: 1, user: 1 }, { unique: true });

// Query members by organization
organizationMemberSchema.index({ organization: 1, status: 1 });

// Query user's organizations
organizationMemberSchema.index({ user: 1, status: 1 });

// Query by role within organization
organizationMemberSchema.index({ organization: 1, role: 1 });

// Query pending invites
organizationMemberSchema.index({ status: 1, inviteExpiresAt: 1 });

// ─── Virtual Fields ───────────────────────────────────────────────────────────
organizationMemberSchema.virtual('isOwner').get(function () {
  return this.role === 'ORGANIZATION_OWNER';
});

organizationMemberSchema.virtual('isActive').get(function () {
  return this.status === 'active';
});

organizationMemberSchema.virtual('isPending').get(function () {
  return this.status === 'pending';
});

organizationMemberSchema.virtual('inviteExpired').get(function () {
  return this.status === 'pending' && this.inviteExpiresAt && new Date() > this.inviteExpiresAt;
});

// ─── Instance Methods ─────────────────────────────────────────────────────────
organizationMemberSchema.methods.acceptInvite = async function () {
  if (this.status !== 'pending') {
    throw new Error('Invite has already been processed');
  }
  
  if (this.inviteExpired) {
    throw new Error('Invite has expired');
  }
  
  this.status = 'active';
  this.acceptedAt = new Date();
  this.joinedAt = new Date();
  this.inviteToken = undefined; // Clear token after acceptance
  
  return await this.save();
};

organizationMemberSchema.methods.updateRole = async function (newRole, newPermissions) {
  this.role = newRole;
  if (newPermissions) {
    this.permissions = newPermissions;
  }
  return await this.save();
};

organizationMemberSchema.methods.remove = async function (removedBy, reason) {
  this.status = 'removed';
  this.removedAt = new Date();
  this.removedBy = removedBy;
  this.removalReason = reason;
  return await this.save();
};

organizationMemberSchema.methods.updateLastActive = async function () {
  this.lastActiveAt = new Date();
  return await this.save();
};

// ─── Static Methods ───────────────────────────────────────────────────────────
organizationMemberSchema.statics.getDefaultPermissions = function (role) {
  const permissionSets = {
    ORGANIZATION_OWNER: {
      movies: ['read', 'create', 'update', 'delete'],
      events: ['read', 'create', 'update', 'delete'],
      dining: ['read', 'create', 'update', 'delete'],
      plays: ['read', 'create', 'update', 'delete'],
      sports: ['read', 'create', 'update', 'delete'],
      activities: ['read', 'create', 'update', 'delete'],
      venues: ['read', 'create', 'update', 'delete'],
      showtimes: ['read', 'create', 'update', 'delete'],
      bookings: ['read'],
      analytics: ['read'],
      team: ['read', 'invite', 'remove', 'update'],
      settings: ['read', 'update'],
    },
    ORGANIZATION_MANAGER: {
      movies: ['read', 'create', 'update', 'delete'],
      events: ['read', 'create', 'update', 'delete'],
      dining: ['read', 'create', 'update', 'delete'],
      plays: ['read', 'create', 'update', 'delete'],
      sports: ['read', 'create', 'update', 'delete'],
      activities: ['read', 'create', 'update', 'delete'],
      venues: ['read', 'create', 'update', 'delete'],
      showtimes: ['read', 'create', 'update', 'delete'],
      bookings: ['read'],
      analytics: ['read'],
      team: ['read', 'invite'],
      settings: ['read'],
    },
    EVENT_MANAGER: {
      movies: ['read', 'create', 'update', 'delete'],
      events: ['read', 'create', 'update', 'delete'],
      dining: ['read', 'create', 'update', 'delete'],
      plays: ['read', 'create', 'update', 'delete'],
      sports: ['read', 'create', 'update', 'delete'],
      activities: ['read', 'create', 'update', 'delete'],
      venues: ['read', 'create', 'update'],
      showtimes: ['read', 'create', 'update', 'delete'],
      bookings: ['read'],
      analytics: ['read'],
      team: ['read'],
      settings: ['read'],
    },
    CONTENT_MANAGER: {
      movies: ['read', 'create', 'update'],
      events: ['read', 'create', 'update'],
      dining: ['read', 'create', 'update'],
      plays: ['read', 'create', 'update'],
      sports: ['read', 'create', 'update'],
      activities: ['read', 'create', 'update'],
      venues: ['read'],
      showtimes: ['read'],
      bookings: [],
      analytics: [],
      team: ['read'],
      settings: ['read'],
    },
    SUPPORT_STAFF: {
      movies: ['read'],
      events: ['read'],
      dining: ['read'],
      plays: ['read'],
      sports: ['read'],
      activities: ['read'],
      venues: ['read'],
      showtimes: ['read'],
      bookings: ['read'],
      analytics: [],
      team: ['read'],
      settings: ['read'],
    },
  };

  return permissionSets[role] || {};
};

organizationMemberSchema.statics.generateInviteToken = function () {
  return require('crypto').randomBytes(32).toString('hex');
};

// ─── Pre-save Hook ────────────────────────────────────────────────────────────
organizationMemberSchema.pre('save', function (next) {
  // Set default permissions based on role if not already set
  if (this.isNew && (!this.permissions || Object.keys(this.permissions).length === 0)) {
    this.permissions = this.constructor.getDefaultPermissions(this.role);
  }

  // Set invite expiry (7 days from invite)
  if (this.isNew && this.status === 'pending' && !this.inviteExpiresAt) {
    this.inviteExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }

  // Generate invite token if pending
  if (this.isNew && this.status === 'pending' && !this.inviteToken) {
    this.inviteToken = this.constructor.generateInviteToken();
  }

  // Set joinedAt when status changes to active
  if (this.isModified('status') && this.status === 'active' && !this.joinedAt) {
    this.joinedAt = new Date();
  }

  next();
});

const OrganizationMember = mongoose.model('OrganizationMember', organizationMemberSchema);

module.exports = OrganizationMember;
