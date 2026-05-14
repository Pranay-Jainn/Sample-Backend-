/**
 * Middleware factory to check resource ownership
 * Verifies that resource belongs to user's organization
 */
const checkOwnership = (Model) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id;

      if (!resourceId) {
        return res.status(400).json({ error: 'Resource ID is required' });
      }

      // Find the resource
      const resource = await Model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      // Super admins can access everything
      if (req.isSuperAdmin) {
        req.resource = resource;
        return next();
      }

      // Check if resource has organization field
      if (!resource.organization) {
        // Legacy content without organization - allow for backward compatibility
        // TODO: After migration, this should be an error
        req.resource = resource;
        return next();
      }

      // Check organization ownership
      if (!req.organization) {
        return res.status(403).json({
          error: 'Access denied. Organization context required.',
        });
      }

      if (resource.organization.toString() !== req.organization._id.toString()) {
        return res.status(403).json({
          error: 'Access denied. Resource belongs to different organization.',
        });
      }

      // Attach resource to request for use in controller
      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership check error:', error);
      return res.status(500).json({ error: 'Error checking resource ownership' });
    }
  };
};

/**
 * Middleware to check if user created the resource
 * More strict than organization ownership
 */
const checkCreator = (Model) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id;

      if (!resourceId) {
        return res.status(400).json({ error: 'Resource ID is required' });
      }

      const resource = await Model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      // Super admins can access everything
      if (req.isSuperAdmin) {
        req.resource = resource;
        return next();
      }

      // Check if user is the creator
      if (resource.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          error: 'Access denied. You can only modify resources you created.',
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Creator check error:', error);
      return res.status(500).json({ error: 'Error checking resource creator' });
    }
  };
};

module.exports = {
  checkOwnership,
  checkCreator,
};
