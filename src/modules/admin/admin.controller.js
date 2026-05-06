const Movie = require('../../models/Movie');
const Event = require('../../models/Event');
const Dining = require('../../models/Dining');
const Play = require('../../models/Play');
const Sport = require('../../models/Sport');
const Activity = require('../../models/Activity');

// Helper function to validate and normalize image URLs
const validateImageUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return { valid: false, error: 'Image URL is required' };
  }

  const trimmedUrl = url.trim();

  // Check for Google redirect/share links
  if (trimmedUrl.includes('google.com/url') || trimmedUrl.includes('google.com/imgres')) {
    return { valid: false, error: 'Google redirect links are not supported. Please use direct image URLs.' };
  }

  // Check for blob URLs
  if (trimmedUrl.startsWith('blob:')) {
    return { valid: false, error: 'Blob URLs are not supported. Please use hosted image URLs.' };
  }

  // Check for data URLs
  if (trimmedUrl.startsWith('data:')) {
    return { valid: false, error: 'Data URLs are not supported. Please upload image to a hosting service.' };
  }

  // Check if URL is valid
  try {
    const urlObj = new URL(trimmedUrl);
    
    // Must be http or https
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return { valid: false, error: 'Image URL must use HTTP or HTTPS protocol' };
    }

    // Check for common image extensions (optional but recommended)
    const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const hasValidExtension = validExtensions.some(ext => 
      urlObj.pathname.toLowerCase().endsWith(ext)
    );

    // Allow URLs without extensions if they're from known image hosting services
    const knownImageHosts = ['unsplash.com', 'imgur.com', 'cloudinary.com', 'amazonaws.com'];
    const isKnownHost = knownImageHosts.some(host => urlObj.hostname.includes(host));

    if (!hasValidExtension && !isKnownHost) {
      console.warn(`⚠️ Image URL may not be a direct image link: ${trimmedUrl}`);
    }

    return { valid: true, url: trimmedUrl };
  } catch (error) {
    return { valid: false, error: 'Invalid URL format' };
  }
};

// ─── Error Handler ────────────────────────────────────────────────────────────
const handleError = (res, error, context = '') => {
  console.error(`[Admin Controller${context ? ` – ${context}` : ''}]`, error);
  const status = error.statusCode || 500;
  const body = { error: error.message || 'Internal server error.' };
  return res.status(status).json(body);
};

// ─── MOVIES ───────────────────────────────────────────────────────────────────

// GET /api/admin/movies
exports.getMovies = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, genre, isActive } = req.query;
    
    const query = {};
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }
    if (genre) {
      query.genre = genre;
    }
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const movies = await Movie.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email');

    const count = await Movie.countDocuments(query);

    return res.status(200).json({
      movies,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    return handleError(res, error, 'getMovies');
  }
};

// GET /api/admin/movies/:id
exports.getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found.' });
    }

    return res.status(200).json({ movie });
  } catch (error) {
    return handleError(res, error, 'getMovieById');
  }
};

// POST /api/admin/movies
exports.createMovie = async (req, res) => {
  try {
    const {
      title,
      description,
      poster,
      trailerUrl,
      duration,
      genre,
      language,
      releaseDate,
      rating,
      releaseType,
      isNowShowing,
      ottPlatformUrl,
      cast,
      director,
    } = req.body;

    if (!title || !description || !poster || !duration || !genre || !language || !releaseDate) {
      return res.status(400).json({
        error: 'Title, description, poster, duration, genre, language, and release date are required.',
      });
    }

    // Validate poster URL
    const posterValidation = validateImageUrl(poster);
    if (!posterValidation.valid) {
      return res.status(400).json({
        error: `Invalid poster URL: ${posterValidation.error}`,
      });
    }

    const movie = await Movie.create({
      title,
      description,
      poster: posterValidation.url,
      trailerUrl,
      duration,
      genre: Array.isArray(genre) ? genre : [genre],
      language: Array.isArray(language) ? language : [language],
      releaseDate,
      rating,
      releaseType: releaseType || 'theatre',
      isNowShowing: isNowShowing !== undefined ? isNowShowing : true,
      ottPlatformUrl: ottPlatformUrl || undefined,
      cast: cast || [],
      director: director || undefined,
      createdBy: req.user._id,
    });

    console.log('✅ Movie created:', movie.title, '| Type:', movie.releaseType, '| Poster:', movie.poster);

    return res.status(201).json({
      message: 'Movie created successfully.',
      movie,
    });
  } catch (error) {
    return handleError(res, error, 'createMovie');
  }
};

// PUT /api/admin/movies/:id
exports.updateMovie = async (req, res) => {
  try {
    const {
      title,
      description,
      poster,
      trailerUrl,
      duration,
      genre,
      language,
      releaseDate,
      rating,
      isActive,
      releaseType,
      isNowShowing,
      ottPlatformUrl,
      cast,
      director,
    } = req.body;

    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ error: 'Movie not found.' });
    }

    // Validate poster URL if it's being updated
    if (poster !== undefined && poster !== movie.poster) {
      const posterValidation = validateImageUrl(poster);
      if (!posterValidation.valid) {
        return res.status(400).json({
          error: `Invalid poster URL: ${posterValidation.error}`,
        });
      }
      movie.poster = posterValidation.url;
    }

    // Update other fields
    if (title !== undefined) movie.title = title;
    if (description !== undefined) movie.description = description;
    if (trailerUrl !== undefined) movie.trailerUrl = trailerUrl;
    if (duration !== undefined) movie.duration = duration;
    if (genre !== undefined) movie.genre = Array.isArray(genre) ? genre : [genre];
    if (language !== undefined) movie.language = Array.isArray(language) ? language : [language];
    if (releaseDate !== undefined) movie.releaseDate = releaseDate;
    if (rating !== undefined) movie.rating = rating;
    if (isActive !== undefined) movie.isActive = isActive;
    if (releaseType !== undefined) movie.releaseType = releaseType;
    if (isNowShowing !== undefined) movie.isNowShowing = isNowShowing;
    if (ottPlatformUrl !== undefined) movie.ottPlatformUrl = ottPlatformUrl;
    if (cast !== undefined) movie.cast = cast;
    if (director !== undefined) movie.director = director;

    await movie.save();

    console.log('✅ Movie updated:', movie.title, '| Type:', movie.releaseType, '| Poster:', movie.poster);

    return res.status(200).json({
      message: 'Movie updated successfully.',
      movie,
    });
  } catch (error) {
    return handleError(res, error, 'updateMovie');
  }
};

// DELETE /api/admin/movies/:id
exports.deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ error: 'Movie not found.' });
    }

    await movie.deleteOne();

    return res.status(200).json({
      message: 'Movie deleted successfully.',
    });
  } catch (error) {
    return handleError(res, error, 'deleteMovie');
  }
};

// ─── EVENTS ───────────────────────────────────────────────────────────────────

// GET /api/admin/events
exports.getEvents = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, category, isActive } = req.query;
    
    const query = {};
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }
    if (category) {
      query.category = category;
    }
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const events = await Event.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email');

    const count = await Event.countDocuments(query);

    return res.status(200).json({
      events,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    return handleError(res, error, 'getEvents');
  }
};

// GET /api/admin/events/:id
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    return res.status(200).json({ event });
  } catch (error) {
    return handleError(res, error, 'getEventById');
  }
};

// POST /api/admin/events
exports.createEvent = async (req, res) => {
  try {
    const { title, description, image, location, date, price, category } = req.body;

    if (!title || !description || !image || !location || !date || price === undefined) {
      return res.status(400).json({
        error: 'Title, description, image, location, date, and price are required.',
      });
    }

    const event = await Event.create({
      title,
      description,
      image,
      location,
      date,
      price,
      category,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      message: 'Event created successfully.',
      event,
    });
  } catch (error) {
    return handleError(res, error, 'createEvent');
  }
};

// PUT /api/admin/events/:id
exports.updateEvent = async (req, res) => {
  try {
    const { title, description, image, location, date, price, category, isActive } = req.body;

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    // Update fields
    if (title !== undefined) event.title = title;
    if (description !== undefined) event.description = description;
    if (image !== undefined) event.image = image;
    if (location !== undefined) event.location = location;
    if (date !== undefined) event.date = date;
    if (price !== undefined) event.price = price;
    if (category !== undefined) event.category = category;
    if (isActive !== undefined) event.isActive = isActive;

    await event.save();

    return res.status(200).json({
      message: 'Event updated successfully.',
      event,
    });
  } catch (error) {
    return handleError(res, error, 'updateEvent');
  }
};

// DELETE /api/admin/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    await event.deleteOne();

    return res.status(200).json({
      message: 'Event deleted successfully.',
    });
  } catch (error) {
    return handleError(res, error, 'deleteEvent');
  }
};

// ─── DINING ───────────────────────────────────────────────────────────────────

// GET /api/admin/dining
exports.getDining = async (req, res) => {
  try {
    const { page = 1, limit = 50, search, cuisine, isActive } = req.query;

    const query = {};
    if (search) query.name = { $regex: search, $options: 'i' };
    if (cuisine) query.cuisine = cuisine;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const dining = await Dining.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email');

    const count = await Dining.countDocuments(query);

    return res.status(200).json({
      dining,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    return handleError(res, error, 'getDining');
  }
};

// GET /api/admin/dining/:id
exports.getDiningById = async (req, res) => {
  try {
    const venue = await Dining.findById(req.params.id).populate('createdBy', 'name email');
    if (!venue) return res.status(404).json({ error: 'Dining venue not found.' });
    return res.status(200).json({ dining: venue });
  } catch (error) {
    return handleError(res, error, 'getDiningById');
  }
};

// POST /api/admin/dining
exports.createDining = async (req, res) => {
  try {
    const { name, description, image, location, cuisine, priceRange, rating, openingHours, tags } = req.body;

    if (!name || !description || !image || !location) {
      return res.status(400).json({ error: 'Name, description, image, and location are required.' });
    }

    const venue = await Dining.create({
      name,
      description,
      image,
      location,
      cuisine: cuisine || 'Other',
      priceRange: priceRange || '$$',
      rating: rating || 0,
      openingHours: openingHours || '',
      tags: tags || [],
      createdBy: req.user._id,
    });

    return res.status(201).json({ message: 'Dining venue created successfully.', dining: venue });
  } catch (error) {
    return handleError(res, error, 'createDining');
  }
};

// PUT /api/admin/dining/:id
exports.updateDining = async (req, res) => {
  try {
    const { name, description, image, location, cuisine, priceRange, rating, openingHours, tags, isActive } = req.body;
    const venue = await Dining.findById(req.params.id);
    if (!venue) return res.status(404).json({ error: 'Dining venue not found.' });

    if (name !== undefined) venue.name = name;
    if (description !== undefined) venue.description = description;
    if (image !== undefined) venue.image = image;
    if (location !== undefined) venue.location = location;
    if (cuisine !== undefined) venue.cuisine = cuisine;
    if (priceRange !== undefined) venue.priceRange = priceRange;
    if (rating !== undefined) venue.rating = rating;
    if (openingHours !== undefined) venue.openingHours = openingHours;
    if (tags !== undefined) venue.tags = tags;
    if (isActive !== undefined) venue.isActive = isActive;

    await venue.save();
    return res.status(200).json({ message: 'Dining venue updated successfully.', dining: venue });
  } catch (error) {
    return handleError(res, error, 'updateDining');
  }
};

// DELETE /api/admin/dining/:id
exports.deleteDining = async (req, res) => {
  try {
    const venue = await Dining.findById(req.params.id);
    if (!venue) return res.status(404).json({ error: 'Dining venue not found.' });
    await venue.deleteOne();
    return res.status(200).json({ message: 'Dining venue deleted successfully.' });
  } catch (error) {
    return handleError(res, error, 'deleteDining');
  }
};

// ─── DASHBOARD STATS ──────────────────────────────────────────────────────────

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalMovies, activeMovies, totalEvents, activeEvents, totalDining, activeDining] = await Promise.all([
      Movie.countDocuments(),
      Movie.countDocuments({ isActive: true }),
      Event.countDocuments(),
      Event.countDocuments({ isActive: true }),
      Dining.countDocuments(),
      Dining.countDocuments({ isActive: true }),
    ]);

    return res.status(200).json({
      stats: {
        totalMovies,
        activeMovies,
        totalEvents,
        activeEvents,
        totalDining,
        activeDining,
      },
    });
  } catch (error) {
    return handleError(res, error, 'getDashboardStats');
  }
};

// ─── Play Management ──────────────────────────────────────────────────────────

exports.getPlays = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, genre, isActive } = req.query;
    const query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    if (genre) query.genre = genre;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const plays = await Play.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Play.countDocuments(query);
    return res.status(200).json({ plays, totalPages: Math.ceil(count / limit), currentPage: page, total: count });
  } catch (error) {
    return handleError(res, error, 'getPlays');
  }
};

exports.getPlayById = async (req, res) => {
  try {
    const play = await Play.findById(req.params.id);
    if (!play) return res.status(404).json({ error: 'Play not found.' });
    return res.status(200).json({ play });
  } catch (error) {
    return handleError(res, error, 'getPlayById');
  }
};

exports.createPlay = async (req, res) => {
  try {
    const play = await Play.create(req.body);
    return res.status(201).json({ message: 'Play created successfully.', play });
  } catch (error) {
    return handleError(res, error, 'createPlay');
  }
};

exports.updatePlay = async (req, res) => {
  try {
    const play = await Play.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!play) return res.status(404).json({ error: 'Play not found.' });
    return res.status(200).json({ message: 'Play updated successfully.', play });
  } catch (error) {
    return handleError(res, error, 'updatePlay');
  }
};

exports.deletePlay = async (req, res) => {
  try {
    const play = await Play.findById(req.params.id);
    if (!play) return res.status(404).json({ error: 'Play not found.' });
    await play.deleteOne();
    return res.status(200).json({ message: 'Play deleted successfully.' });
  } catch (error) {
    return handleError(res, error, 'deletePlay');
  }
};

// ─── SPORTS ──────────────────────────────────────────────────────────────────

exports.getSports = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, category, isActive } = req.query;
    const query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    if (category) query.category = category;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const sports = await Sport.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Sport.countDocuments(query);
    return res.status(200).json({ sports, totalPages: Math.ceil(count / limit), currentPage: page, total: count });
  } catch (error) {
    return handleError(res, error, 'getSports');
  }
};

exports.getSportById = async (req, res) => {
  try {
    const sport = await Sport.findById(req.params.id);
    if (!sport) return res.status(404).json({ error: 'Sport not found.' });
    return res.status(200).json({ sport });
  } catch (error) {
    return handleError(res, error, 'getSportById');
  }
};

exports.createSport = async (req, res) => {
  try {
    const sport = await Sport.create(req.body);
    return res.status(201).json({ message: 'Sport created successfully.', sport });
  } catch (error) {
    return handleError(res, error, 'createSport');
  }
};

exports.updateSport = async (req, res) => {
  try {
    const sport = await Sport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!sport) return res.status(404).json({ error: 'Sport not found.' });
    return res.status(200).json({ message: 'Sport updated successfully.', sport });
  } catch (error) {
    return handleError(res, error, 'updateSport');
  }
};

exports.deleteSport = async (req, res) => {
  try {
    const sport = await Sport.findById(req.params.id);
    if (!sport) return res.status(404).json({ error: 'Sport not found.' });
    await sport.deleteOne();
    return res.status(200).json({ message: 'Sport deleted successfully.' });
  } catch (error) {
    return handleError(res, error, 'deleteSport');
  }
};

// ─── ACTIVITIES ──────────────────────────────────────────────────────────────

exports.getActivities = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, category, isActive } = req.query;
    const query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    if (category) query.category = category;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Activity.countDocuments(query);
    return res.status(200).json({ activities, totalPages: Math.ceil(count / limit), currentPage: page, total: count });
  } catch (error) {
    return handleError(res, error, 'getActivities');
  }
};

exports.getActivityById = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ error: 'Activity not found.' });
    return res.status(200).json({ activity });
  } catch (error) {
    return handleError(res, error, 'getActivityById');
  }
};

exports.createActivity = async (req, res) => {
  try {
    const activity = await Activity.create(req.body);
    return res.status(201).json({ message: 'Activity created successfully.', activity });
  } catch (error) {
    return handleError(res, error, 'createActivity');
  }
};

exports.updateActivity = async (req, res) => {
  try {
    const activity = await Activity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!activity) return res.status(404).json({ error: 'Activity not found.' });
    return res.status(200).json({ message: 'Activity updated successfully.', activity });
  } catch (error) {
    return handleError(res, error, 'updateActivity');
  }
};

exports.deleteActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ error: 'Activity not found.' });
    await activity.deleteOne();
    return res.status(200).json({ message: 'Activity deleted successfully.' });
  } catch (error) {
    return handleError(res, error, 'deleteActivity');
  }
};

// ─── DASHBOARD STATS ──────────────────────────────────────────────────────────

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalMovies, activeMovies,
      totalEvents, activeEvents,
      totalDining, activeDining,
      totalPlays, activePlays,
      totalSports, activeSports,
      totalActivities, activeActivities
    ] = await Promise.all([
      Movie.countDocuments(),
      Movie.countDocuments({ isActive: true }),
      Event.countDocuments(),
      Event.countDocuments({ isActive: true }),
      Dining.countDocuments(),
      Dining.countDocuments({ isActive: true }),
      Play.countDocuments(),
      Play.countDocuments({ isActive: true }),
      Sport.countDocuments(),
      Sport.countDocuments({ isActive: true }),
      Activity.countDocuments(),
      Activity.countDocuments({ isActive: true }),
    ]);

    return res.status(200).json({
      stats: {
        totalMovies, activeMovies,
        totalEvents, activeEvents,
        totalDining, activeDining,
        totalPlays, activePlays,
        totalSports, activeSports,
        totalActivities, activeActivities,
      },
    });
  } catch (error) {
    return handleError(res, error, 'getDashboardStats');
  }
};
