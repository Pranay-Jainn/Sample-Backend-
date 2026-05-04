const { Router } = require('express');
const controller = require('./movies.controller');

const router = Router();

// Public routes - no authentication required
router.get('/', controller.getMovies);
router.get('/trending', controller.getTrendingMovies);
router.get('/new-arrivals', controller.getNewArrivals);
router.get('/:id', controller.getMovieById);

module.exports = router;
