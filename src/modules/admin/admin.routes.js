const { Router } = require('express');
const controller = require('./admin.controller');
const { protect, adminOnly } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissions');

const router = Router();

// All routes require authentication and admin role
router.use(protect, adminOnly);

// Dashboard stats (all admins can view, but filtered by their permissions)
router.get('/stats', controller.getDashboardStats);

// Get admin permissions and accessible resources
router.get('/permissions', controller.getAdminPermissions);

// Movie routes - only movie_admin and super_admin
router.get('/movies', checkPermission('movies', 'read'), controller.getMovies);
router.get('/movies/:id', checkPermission('movies', 'read'), controller.getMovieById);
router.post('/movies', checkPermission('movies', 'create'), controller.createMovie);
router.put('/movies/:id', checkPermission('movies', 'update'), controller.updateMovie);
router.delete('/movies/:id', checkPermission('movies', 'delete'), controller.deleteMovie);

// Event routes - only event_admin and super_admin
router.get('/events', checkPermission('events', 'read'), controller.getEvents);
router.get('/events/:id', checkPermission('events', 'read'), controller.getEventById);
router.post('/events', checkPermission('events', 'create'), controller.createEvent);
router.put('/events/:id', checkPermission('events', 'update'), controller.updateEvent);
router.delete('/events/:id', checkPermission('events', 'delete'), controller.deleteEvent);

// Dining routes - only dining_admin and super_admin
router.get('/dining', checkPermission('dining', 'read'), controller.getDining);
router.get('/dining/:id', checkPermission('dining', 'read'), controller.getDiningById);
router.post('/dining', checkPermission('dining', 'create'), controller.createDining);
router.put('/dining/:id', checkPermission('dining', 'update'), controller.updateDining);
router.delete('/dining/:id', checkPermission('dining', 'delete'), controller.deleteDining);

// Play routes - only play_admin and super_admin
router.get('/plays', checkPermission('plays', 'read'), controller.getPlays);
router.get('/plays/:id', checkPermission('plays', 'read'), controller.getPlayById);
router.post('/plays', checkPermission('plays', 'create'), controller.createPlay);
router.put('/plays/:id', checkPermission('plays', 'update'), controller.updatePlay);
router.delete('/plays/:id', checkPermission('plays', 'delete'), controller.deletePlay);

// Sport routes - only sport_admin and super_admin
router.get('/sports', checkPermission('sports', 'read'), controller.getSports);
router.get('/sports/:id', checkPermission('sports', 'read'), controller.getSportById);
router.post('/sports', checkPermission('sports', 'create'), controller.createSport);
router.put('/sports/:id', checkPermission('sports', 'update'), controller.updateSport);
router.delete('/sports/:id', checkPermission('sports', 'delete'), controller.deleteSport);

// Activity routes - only activity_admin and super_admin
router.get('/activities', checkPermission('activities', 'read'), controller.getActivities);
router.get('/activities/:id', checkPermission('activities', 'read'), controller.getActivityById);
router.post('/activities', checkPermission('activities', 'create'), controller.createActivity);
router.put('/activities/:id', checkPermission('activities', 'update'), controller.updateActivity);
router.delete('/activities/:id', checkPermission('activities', 'delete'), controller.deleteActivity);

module.exports = router;
