const express = require('express');
const router = express.Router();
const activitiesController = require('./activities.controller');
const { protect, adminOnly } = require('../../middleware/authMiddleware');

// Public routes
router.get('/', activitiesController.getActivities);
router.get('/:id', activitiesController.getActivityById);

// Admin routes
router.post('/', protect, adminOnly, activitiesController.createActivity);
router.put('/:id', protect, adminOnly, activitiesController.updateActivity);
router.delete('/:id', protect, adminOnly, activitiesController.deleteActivity);

module.exports = router;
