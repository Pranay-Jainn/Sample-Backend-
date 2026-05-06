const { Router } = require('express');
const controller = require('./admin.controller');
const { protect, adminOnly } = require('../../middleware/authMiddleware');

const router = Router();

// All routes require authentication and admin role
router.use(protect, adminOnly);

// Dashboard stats
router.get('/stats', controller.getDashboardStats);

// Movie routes
router.get('/movies', controller.getMovies);
router.get('/movies/:id', controller.getMovieById);
router.post('/movies', controller.createMovie);
router.put('/movies/:id', controller.updateMovie);
router.delete('/movies/:id', controller.deleteMovie);

// Event routes
router.get('/events', controller.getEvents);
router.get('/events/:id', controller.getEventById);
router.post('/events', controller.createEvent);
router.put('/events/:id', controller.updateEvent);
router.delete('/events/:id', controller.deleteEvent);

// Dining routes
router.get('/dining', controller.getDining);
router.get('/dining/:id', controller.getDiningById);
router.post('/dining', controller.createDining);
router.put('/dining/:id', controller.updateDining);
router.delete('/dining/:id', controller.deleteDining);

module.exports = router;
