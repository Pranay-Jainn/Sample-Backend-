/**
 * Role-Based Access Control (RBAC) Middleware
 * Checks organization-level permissions
 */

/**
 * Check if user has permission for resource and action
 */
const checkPermission = (resource, action) => {
  return (req, res, next) => {
    // Super admins bypass all permission checks
    if (req.isSuperAdmin) {
      return next();
    }

    // Check if user has organization context
    if (!req.organization) {
      return res.status(403).json({
        error: 'Access denied. Organization context required.',
      });
    }

    // Check if user has permissions
    if (!req.organizationPermissions) {
      return res.status(403).json({
        error: 'Access denied. No permissions found.',
      });
    }

    // Check specific permission
    const resourcePermissions = req.organizationPermissions[resource];

    if (!resourcePermissions || !resourcePermissions.includes(action)) {
      return res.status(403).json({
        error: 'Access denied. Insufficient permissions.',
        required: `${resource}:${action}`,
        yourRole: req.organizationRole,
      });
    }

    next();
  };
};

/**
 * Check if user has any of the specified roles
 */
const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    // Super admins bypass role checks
    if (req.isSuperAdmin) {
      return next();
    }

    if (!req.organizationRole) {
      return res.status(403).json({
        error: 'Access denied. No role found.',
      });
    }

    if (!allowedRoles.includes(req.organizationRole)) {
      return res.status(403).json({
        error: 'Access denied. Insufficient role.',
        required: allowedRoles,
        yourRole: req.organizationRole,
      });
    }

    next();
  };
};

/**
 * Check if user is organization owner
 */
const requireOwner = (req, res, next) => {
  if (req.isSuperAdmin) {
    return next();
  }

  if (req.organizationRole !== 'ORGANIZATION_OWNER') {
    return res.status(403).json({
      error: 'Access denied. Organization owner role required.',
    });
  }

  next();
};

/**
 * Check if user is organization owner or manager
 */
const requireOwnerOrManager = (req, res, next) => {
  if (req.isSuperAdmin) {
    return next();
  }

  const allowedRoles = ['ORGANIZATION_OWNER', 'ORGANIZATION_MANAGER'];

  if (!allowedRoles.includes(req.organizationRole)) {
    return res.status(403).json({
      error: 'Access denied. Owner or manager role required.',
    });
  }

  next();
};

module.exports = {
  checkPermission,
  checkRole,
  requireOwner,
  requireOwnerOrManager,
};
