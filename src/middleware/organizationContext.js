const OrganizationMember = require('../models/OrganizationMember');

/**
 * Middleware to load user's organization context
 * Adds req.organization, req.organizationRole, req.organizationPermissions
 */
const organizationContext = async (req, res, next) => {
  try {
    // Skip if no authenticated user
    if (!req.user) {
      return next();
    }

    // Super admins don't need organization context
    if (req.user.role === 'admin' && req.user.adminType === 'super_admin') {
      req.isSuperAdmin = true;
      return next();
    }

    // Load user's active organization membership
    const membership = await OrganizationMember.findOne({
      user: req.user._id,
      status: 'active',
    })
      .populate('organization')
      .lean();

    if (membership) {
      req.organization = membership.organization;
      req.organizationRole = membership.role;
      req.organizationPermissions = membership.permissions;
      req.organizationMembership = membership;
    }

    next();
  } catch (error) {
    console.error('Organization context middleware error:', error);
    // Don't fail the request, just continue without organization context
    next();
  }
};

/**
 * Middleware to require organization context
 * Use after organizationContext middleware
 */
const requireOrganization = (req, res, next) => {
  // Super admins bypass this check
  if (req.isSuperAdmin) {
    return next();
  }

  if (!req.organization) {
    return res.status(403).json({
      error: 'Organization context required. Please join or create an organization.',
    });
  }

  next();
};

module.exports = {
  organizationContext,
  requireOrganization,
};
