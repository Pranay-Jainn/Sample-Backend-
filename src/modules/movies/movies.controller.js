const Movie = require('../../models/Movie');

// ─── Error Handler ────────────────────────────────────────────────────────────
const handleError = (res, error, context = '') => {
  console.error(`[Movies Controller${context ? ` – ${context}` : ''}]`, error);
  const status = error.statusCode || 500;
  const body = { error: error.message || 'Internal server error.' };
  return res.status(status).json(body);
};

// ─── PUBLIC MOVIE ENDPOINTS ───────────────────────────────────────────────────

// GET /api/movies - Get all active movies (public)
exports.getMovies = async (req, res) => {
  try {
    const { search, genre, language, limit = 50 } = req.query;
    
    const query = { isActive: true };
    
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }
    if (genre && genre !== 'All') {
      query.genre = genre;
    }
    if (language && language !== 'All') {
      query.language = { $in: [language] };
    }

    const movies = await Movie.find(query)
      .sort({ releaseDate: -1 })
      .limit(parseInt(limit))
      .select('-createdBy -__v');

    return res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });
  } catch (error) {
    return handleError(res, error, 'getMovies');
  }
};

// GET /api/movies/trending - Get trending movies (public)
exports.getTrendingMovies = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    // Get movies with high ratings, recently released
    const movies = await Movie.find({ isActive: true })
      .sort({ imdbRating: -1, releaseDate: -1 })
      .limit(parseInt(limit))
      .select('-createdBy -__v');

    return res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });
  } catch (error) {
    return handleError(res, error, 'getTrendingMovies');
  }
};

// GET /api/movies/new-arrivals - Get newly added movies (public)
exports.getNewArrivals = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    // Get recently created movies
    const movies = await Movie.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .select('-createdBy -__v');

    return res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });
  } catch (error) {
    return handleError(res, error, 'getNewArrivals');
  }
};

// GET /api/movies/:id - Get single movie by ID (public)
exports.getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findOne({ 
      _id: req.params.id, 
      isActive: true 
    }).select('-createdBy -__v');
    
    if (!movie) {
      return res.status(404).json({ 
        success: false,
        error: 'Movie not found.' 
      });
    }

    return res.status(200).json({
      success: true,
      movie,
    });
  } catch (error) {
    return handleError(res, error, 'getMovieById');
  }
};
