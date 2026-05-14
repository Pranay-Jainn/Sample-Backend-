/**
 * Utility functions for organization-scoped queries
 * Ensures data isolation between organizations
 */

/**
 * Add organization scope to query
 * @param {Object} query - Mongoose query object
 * @param {Object} req - Express request object
 * @returns {Object} - Scoped query
 */
const addOrganizationScope = (query, req) => {
  // Super admins can see all organizations
  if (req.isSuperAdmin) {
    // If explicitly requesting all organizations
    if (req.query.allOrganizations === 'true') {
      return query;
    }
    // If filtering by specific organization
    if (req.query.organizationId) {
      query.organization = req.query.organizationId;
      return query;
    }
    // Default: show all
    return query;
  }

  // Regular users: scope to their organization
  if (req.organization) {
    query.organization = req.organization._id;
  } else {
    // No organization context - only show content without organization (legacy)
    query.organization = null;
  }

  return query;
};

/**
 * Get organization-scoped find query
 * @param {Model} Model - Mongoose model
 * @param {Object} req - Express request object
 * @param {Object} additionalQuery - Additional query conditions
 * @returns {Query} - Mongoose query
 */
const scopedFind = (Model, req, additionalQuery = {}) => {
  const query = { ...additionalQuery };
  addOrganizationScope(query, req);
  return Model.find(query);
};

/**
 * Get organization-scoped findOne query
 * @param {Model} Model - Mongoose model
 * @param {Object} req - Express request object
 * @param {Object} additionalQuery - Additional query conditions
 * @returns {Query} - Mongoose query
 */
const scopedFindOne = (Model, req, additionalQuery = {}) => {
  const query = { ...additionalQuery };
  addOrganizationScope(query, req);
  return Model.findOne(query);
};

/**
 * Get organization-scoped count query
 * @param {Model} Model - Mongoose model
 * @param {Object} req - Express request object
 * @param {Object} additionalQuery - Additional query conditions
 * @returns {Query} - Mongoose query
 */
const scopedCount = (Model, req, additionalQuery = {}) => {
  const query = { ...additionalQuery };
  addOrganizationScope(query, req);
  return Model.countDocuments(query);
};

/**
 * Validate that resource belongs to user's organization
 * @param {Object} resource - Resource document
 * @param {Object} req - Express request object
 * @returns {Boolean} - True if valid, throws error if not
 */
const validateOrganizationAccess = (resource, req) => {
  // Super admins can access everything
  if (req.isSuperAdmin) {
    return true;
  }

  // Resource without organization (legacy content)
  if (!resource.organization) {
    return true; // Allow for backward compatibility
  }

  // Check organization match
  if (!req.organization) {
    throw new Error('Organization context required');
  }

  if (resource.organization.toString() !== req.organization._id.toString()) {
    throw new Error('Access denied. Resource belongs to different organization.');
  }

  return true;
};

/**
 * Get organization filter for aggregation pipelines
 * @param {Object} req - Express request object
 * @returns {Object} - Match stage for aggregation
 */
const getOrganizationMatch = (req) => {
  if (req.isSuperAdmin && req.query.allOrganizations === 'true') {
    return {}; // No filter
  }

  if (req.isSuperAdmin && req.query.organizationId) {
    return { organization: mongoose.Types.ObjectId(req.query.organizationId) };
  }

  if (req.organization) {
    return { organization: req.organization._id };
  }

  return { organization: null }; // Legacy content
};

/**
 * Attach organization to new resource
 * @param {Object} data - Resource data
 * @param {Object} req - Express request object
 * @returns {Object} - Data with organization
 */
const attachOrganization = (data, req) => {
  // Don't override if already set
  if (data.organization) {
    return data;
  }

  // Attach user's organization if available
  if (req.organization) {
    data.organization = req.organization._id;
  }

  // Attach creator
  if (req.user && !data.createdBy) {
    data.createdBy = req.user._id;
  }

  return data;
};

/**
 * Check if user can access organization
 * @param {String} organizationId - Organization ID
 * @param {Object} req - Express request object
 * @returns {Boolean}
 */
const canAccessOrganization = (organizationId, req) => {
  if (req.isSuperAdmin) {
    return true;
  }

  if (!req.organization) {
    return false;
  }

  return req.organization._id.toString() === organizationId.toString();
};

module.exports = {
  addOrganizationScope,
  scopedFind,
  scopedFindOne,
  scopedCount,
  validateOrganizationAccess,
  getOrganizationMatch,
  attachOrganization,
  canAccessOrganization,
};
