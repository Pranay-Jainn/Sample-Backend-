const express = require('express');
const router = express.Router();
const sportsController = require('./sports.controller');
const { protect, adminOnly } = require('../../middleware/authMiddleware');

// Public routes
router.get('/', sportsController.getSports);
router.get('/:id', sportsController.getSportById);

// Admin routes
router.post('/', protect, adminOnly, sportsController.createSport);
router.put('/:id', protect, adminOnly, sportsController.updateSport);
router.delete('/:id', protect, adminOnly, sportsController.deleteSport);

module.exports = router;
