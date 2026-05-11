const { Router } = require('express');
const controller = require('./partner.controller');
const { protect, adminOnly } = require('../../middleware/authMiddleware');

const router = Router();

// User routes (protected - must be logged in)
router.post('/submit', protect, controller.submitPartnerRequest);
router.get('/my-requests', protect, controller.getMyRequests);

// Admin routes (super admin only)
router.get('/requests', protect, adminOnly, controller.getAllRequests);
router.put('/requests/:requestId/approve', protect, adminOnly, controller.approveRequest);
router.put('/requests/:requestId/reject', protect, adminOnly, controller.rejectRequest);

module.exports = router;
