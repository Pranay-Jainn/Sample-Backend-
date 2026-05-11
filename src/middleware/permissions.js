/**
 * Role-Based Access Control (RBAC) Permissions System
 * Defines what resources each admin type can access
 */

const ADMIN_PERMISSIONS = {
  super_admin: {
    movies: ['read', 'create', 'update', 'delete'],
    events: ['read', 'create', 'update', 'delete'],
    dining: ['read', 'create', 'update', 'delete'],
    plays: ['read', 'create', 'update', 'delete'],
    sports: ['read', 'create', 'update', 'delete'],
    activities: ['read', 'create', 'update', 'delete'],
    stats: ['read'], // Can see all stats
  },
  movie_admin: {
    movies: ['read', 'create', 'update', 'delete'],
    stats: ['read'], // Can only see movie stats
  },
  event_admin: {
    events: ['read', 'create', 'update', 'delete'],
    stats: ['read'], // Can only see event stats
  },
  dining_admin: {
    dining: ['read', 'create', 'update', 'delete'],
    stats: ['read'], // Can only see dining stats
  },
  play_admin: {
    plays: ['read', 'create', 'update', 'delete'],
    stats: ['read'], // Can only see play stats
  },
  sport_admin: {
    sports: ['read', 'create', 'update', 'delete'],
    stats: ['read'], // Can only see sport stats
  },
  activity_admin: {
    activities: ['read', 'create', 'update', 'delete'],
    stats: ['read'], // Can only see activity stats
  },
};

/**
 * Check if user has permission for a specific resource and action
 * @param {Object} user - User object with role and adminType
 * @param {String} resource - Resource name (movies, events, etc.)
 * @param {String} action - Action type (read, create, update, delete)
 * @returns {Boolean}
 */
const hasPermission = (user, resource, action) => {
  if (!user || user.role !== 'admin') {
    return false;
  }

  // Default to super_admin for backward compatibility with existing admins
  const adminType = user.adminType || 'super_admin';
  const permissions = ADMIN_PERMISSIONS[adminType];
  
  if (!permissions) {
    return false;
  }

  const resourcePermissions = permissions[resource];
  if (!resourcePermissions) {
    return false;
  }

  return resourcePermissions.includes(action);
};

/**
 * Middleware to check resource-level permissions
 * @param {String} resource - Resource name
 * @param {String} action - Action type
 */
const checkPermission = (resource, action) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    if (!hasPermission(req.user, resource, action)) {
      return res.status(403).json({ 
        error: 'Access denied. You do not have permission to perform this action.',
        requiredPermission: `${resource}:${action}`,
        yourRole: req.user.adminType,
      });
    }

    next();
  };
};

/**
 * Get accessible resources for a user
 * @param {Object} user - User object
 * @returns {Array} - List of resources user can access
 */
const getAccessibleResources = (user) => {
  console.log('🔍 getAccessibleResources called with user:', {
    role: user?.role,
    adminType: user?.adminType,
    hasUser: !!user,
  });

  if (!user || user.role !== 'admin') {
    console.log('❌ User is not admin or user is null');
    return [];
  }

  // Default to super_admin for backward compatibility with existing admins
  const adminType = user.adminType || 'super_admin';
  console.log('🔍 Using adminType:', adminType);

  const permissions = ADMIN_PERMISSIONS[adminType];
  console.log('🔍 Permissions for', adminType, ':', permissions);
  
  if (!permissions) {
    console.log('❌ No permissions found for adminType:', adminType);
    return [];
  }

  const resources = Object.keys(permissions).filter(resource => resource !== 'stats');
  console.log('🔍 Accessible resources:', resources);

  return resources;
};

/**
 * Get user's permissions object
 * @param {Object} user - User object
 * @returns {Object} - Permissions object
 */
const getUserPermissions = (user) => {
  console.log('🔍 getUserPermissions called with user:', {
    role: user?.role,
    adminType: user?.adminType,
    hasUser: !!user,
  });

  if (!user || user.role !== 'admin') {
    console.log('❌ User is not admin or user is null');
    return {};
  }

  // Default to super_admin for backward compatibility with existing admins
  const adminType = user.adminType || 'super_admin';
  console.log('🔍 Using adminType:', adminType);

  const permissions = ADMIN_PERMISSIONS[adminType] || {};
  console.log('🔍 Returning permissions:', permissions);

  return permissions;
};

module.exports = {
  ADMIN_PERMISSIONS,
  hasPermission,
  checkPermission,
  getAccessibleResources,
  getUserPermissions,
};
