const express = require('express');
const router = express.Router();
const playsController = require('./plays.controller');
const { protect, adminOnly } = require('../../middleware/authMiddleware');

// Public routes
router.get('/', playsController.getPlays);
router.get('/:id', playsController.getPlayById);

// Admin routes
router.post('/', protect, adminOnly, playsController.createPlay);
router.put('/:id', protect, adminOnly, playsController.updatePlay);
router.delete('/:id', protect, adminOnly, playsController.deletePlay);

module.exports = router;
