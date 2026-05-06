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

// Play routes
router.get('/plays', controller.getPlays);
router.get('/plays/:id', controller.getPlayById);
router.post('/plays', controller.createPlay);
router.put('/plays/:id', controller.updatePlay);
router.delete('/plays/:id', controller.deletePlay);

// Sport routes
router.get('/sports', controller.getSports);
router.get('/sports/:id', controller.getSportById);
router.post('/sports', controller.createSport);
router.put('/sports/:id', controller.updateSport);
router.delete('/sports/:id', controller.deleteSport);

// Activity routes
router.get('/activities', controller.getActivities);
router.get('/activities/:id', controller.getActivityById);
router.post('/activities', controller.createActivity);
router.put('/activities/:id', controller.updateActivity);
router.delete('/activities/:id', controller.deleteActivity);

module.exports = router;
