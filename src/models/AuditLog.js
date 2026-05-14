const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    // ─── Context ──────────────────────────────────────────────────────────────
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      index: true,
      // Nullable for platform-level actions (e.g., super admin actions)
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },

    // ─── Action Details ───────────────────────────────────────────────────────
    action: {
      type: String,
      required: [true, 'Action is required'],
      enum: [
        // CRUD operations
        'create',
        'read',
        'update',
        'delete',
        
        // Publishing & Moderation
        'publish',
        'unpublish',
        'approve',
        'reject',
        'moderate',
        
        // Organization Management
        'invite',
        'remove_member',
        'update_role',
        'transfer_ownership',
        'verify_organization',
        'suspend_organization',
        'unsuspend_organization',
        
        // Authentication
        'login',
        'logout',
        'password_change',
        'password_reset',
        
        // Settings
        'update_settings',
        'update_permissions',
        
        // Financial
        'payout_request',
        'payout_processed',
        
        // Other
        'export_data',
        'import_data',
        'bulk_operation',
      ],
      index: true,
    },

    // ─── Resource Details ─────────────────────────────────────────────────────
    resource: {
      type: String,
      required: [true, 'Resource type is required'],
      enum: [
        'movie',
        'event',
        'dining',
        'play',
        'sport',
        'activity',
        'venue',
        'showtime',
        'booking',
        'user',
        'organization',
        'organization_member',
        'partner_request',
        'settings',
        'payout',
        'subscription',
        'other',
      ],
      index: true,
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      // Reference to the actual resource (polymorphic)
      index: true,
    },
    resourceName: {
      type: String,
      trim: true,
      // Human-readable name of the resource (e.g., movie title)
    },

    // ─── Change Tracking ──────────────────────────────────────────────────────
    changes: {
      type: mongoose.Schema.Types.Mixed,
      // Stores before/after values for update operations
      // Example: { before: { title: 'Old Title' }, after: { title: 'New Title' } }
    },

    // ─── Request Context ──────────────────────────────────────────────────────
    ipAddress: {
      type: String,
      trim: true,
    },
    userAgent: {
      type: String,
      trim: true,
    },
    requestId: {
      type: String,
      trim: true,
      // Correlation ID for tracing related operations
    },

    // ─── Status & Result ──────────────────────────────────────────────────────
    status: {
      type: String,
      enum: ['success', 'failure', 'partial'],
      default: 'success',
    },
    errorMessage: {
      type: String,
      trim: true,
      // If status is 'failure', store error details
    },

    // ─── Additional Metadata ──────────────────────────────────────────────────
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      // Additional context-specific data
      // Example: { affectedRecords: 10, duration: 1234 }
    },

    // ─── Timestamp ────────────────────────────────────────────────────────────
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false, // We use custom timestamp field
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
// Query logs by organization and time (most common query)
auditLogSchema.index({ organization: 1, timestamp: -1 });

// Query logs by user and time
auditLogSchema.index({ user: 1, timestamp: -1 });

// Query logs by resource
auditLogSchema.index({ resource: 1, resourceId: 1, timestamp: -1 });

// Query logs by action type
auditLogSchema.index({ action: 1, timestamp: -1 });

// Query logs by status (for error tracking)
auditLogSchema.index({ status: 1, timestamp: -1 });

// Compound index for organization-specific resource queries
auditLogSchema.index({ organization: 1, resource: 1, timestamp: -1 });

// TTL index - automatically delete logs older than 1 year (optional)
// Uncomment if you want automatic log cleanup
// auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 31536000 });

// ─── Static Methods ───────────────────────────────────────────────────────────
auditLogSchema.statics.log = async function (data) {
  try {
    return await this.create({
      organization: data.organization || null,
      user: data.user,
      action: data.action,
      resource: data.resource,
      resourceId: data.resourceId || null,
      resourceName: data.resourceName || null,
      changes: data.changes || null,
      ipAddress: data.ipAddress || null,
      userAgent: data.userAgent || null,
      requestId: data.requestId || null,
      status: data.status || 'success',
      errorMessage: data.errorMessage || null,
      metadata: data.metadata || null,
      timestamp: data.timestamp || new Date(),
    });
  } catch (error) {
    // Don't let audit logging failures break the main operation
    console.error('Failed to create audit log:', error);
    return null;
  }
};

auditLogSchema.statics.logCreate = async function (user, organization, resource, resourceId, resourceName, metadata = {}) {
  return await this.log({
    user,
    organization,
    action: 'create',
    resource,
    resourceId,
    resourceName,
    metadata,
  });
};

auditLogSchema.statics.logUpdate = async function (user, organization, resource, resourceId, resourceName, changes, metadata = {}) {
  return await this.log({
    user,
    organization,
    action: 'update',
    resource,
    resourceId,
    resourceName,
    changes,
    metadata,
  });
};

auditLogSchema.statics.logDelete = async function (user, organization, resource, resourceId, resourceName, metadata = {}) {
  return await this.log({
    user,
    organization,
    action: 'delete',
    resource,
    resourceId,
    resourceName,
    metadata,
  });
};

auditLogSchema.statics.getOrganizationLogs = async function (organizationId, options = {}) {
  const {
    page = 1,
    limit = 50,
    action = null,
    resource = null,
    userId = null,
    startDate = null,
    endDate = null,
  } = options;

  const query = { organization: organizationId };

  if (action) query.action = action;
  if (resource) query.resource = resource;
  if (userId) query.user = userId;
  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) query.timestamp.$gte = new Date(startDate);
    if (endDate) query.timestamp.$lte = new Date(endDate);
  }

  const logs = await this.find(query)
    .sort({ timestamp: -1 })
    .limit(limit)
    .skip((page - 1) * limit)
    .populate('user', 'name email')
    .lean();

  const total = await this.countDocuments(query);

  return {
    logs,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};

auditLogSchema.statics.getUserLogs = async function (userId, options = {}) {
  const {
    page = 1,
    limit = 50,
    action = null,
    resource = null,
    startDate = null,
    endDate = null,
  } = options;

  const query = { user: userId };

  if (action) query.action = action;
  if (resource) query.resource = resource;
  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) query.timestamp.$gte = new Date(startDate);
    if (endDate) query.timestamp.$lte = new Date(endDate);
  }

  const logs = await this.find(query)
    .sort({ timestamp: -1 })
    .limit(limit)
    .skip((page - 1) * limit)
    .populate('organization', 'name slug')
    .lean();

  const total = await this.countDocuments(query);

  return {
    logs,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};

auditLogSchema.statics.getResourceLogs = async function (resource, resourceId, options = {}) {
  const { page = 1, limit = 50 } = options;

  const query = { resource, resourceId };

  const logs = await this.find(query)
    .sort({ timestamp: -1 })
    .limit(limit)
    .skip((page - 1) * limit)
    .populate('user', 'name email')
    .populate('organization', 'name slug')
    .lean();

  const total = await this.countDocuments(query);

  return {
    logs,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};

// ─── Instance Methods ─────────────────────────────────────────────────────────
auditLogSchema.methods.getFormattedTimestamp = function () {
  return this.timestamp.toISOString();
};

auditLogSchema.methods.getActionDescription = function () {
  const descriptions = {
    create: 'Created',
    read: 'Viewed',
    update: 'Updated',
    delete: 'Deleted',
    publish: 'Published',
    unpublish: 'Unpublished',
    approve: 'Approved',
    reject: 'Rejected',
    moderate: 'Moderated',
    invite: 'Invited',
    remove_member: 'Removed member',
    update_role: 'Updated role',
    transfer_ownership: 'Transferred ownership',
    verify_organization: 'Verified organization',
    suspend_organization: 'Suspended organization',
    unsuspend_organization: 'Unsuspended organization',
    login: 'Logged in',
    logout: 'Logged out',
    password_change: 'Changed password',
    password_reset: 'Reset password',
    update_settings: 'Updated settings',
    update_permissions: 'Updated permissions',
    payout_request: 'Requested payout',
    payout_processed: 'Processed payout',
    export_data: 'Exported data',
    import_data: 'Imported data',
    bulk_operation: 'Performed bulk operation',
  };

  return descriptions[this.action] || this.action;
};

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
