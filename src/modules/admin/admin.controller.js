const Movie = require('../../models/Movie');
const Event = require('../../models/Event');
const Dining = require('../../models/Dining');
const Play = require('../../models/Play');
const Sport = require('../../models/Sport');
const Activity = require('../../models/Activity');
const User = require('../../models/User');
const { getUserPermissions, getAccessibleResources } = require('../../middleware/permissions');
const { addOrganizationScope, attachOrganization } = require('../../utils/scopedQuery');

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
    const { page = 1, limit = 1000, search, genre, isActive } = req.query;
    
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

    // Add organization scope
    addOrganizationScope(query, req);

    const movies = await Movie.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email')
      .populate('organization', 'name slug');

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

    // Prepare movie data
    const movieData = {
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
    };

    // Attach organization and set moderation status
    attachOrganization(movieData, req);
    
    // Set moderation status based on organization trust
    if (req.organization && req.organization.autoPublish) {
      movieData.moderationStatus = 'approved';
      movieData.isPublished = true;
      movieData.publishedAt = new Date();
    } else if (req.organization) {
      movieData.moderationStatus = 'pending';
      movieData.isPublished = false;
    } else {
      // Legacy: no organization (backward compatibility)
      movieData.moderationStatus = 'approved';
      movieData.isPublished = true;
    }

    const movie = await Movie.create(movieData);

    console.log('✅ Movie created:', movie.title, '| Org:', movie.organization || 'none', '| Status:', movie.moderationStatus);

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
    
    // Track who updated
    movie.updatedBy = req.user._id;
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
    const { page = 1, limit = 1000, search, category, isActive } = req.query;
    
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

    // Add organization scope
    addOrganizationScope(query, req);

    const events = await Event.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email')
      .populate('organization', 'name slug');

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

    // Prepare event data
    const eventData = {
      title,
      description,
      image,
      location,
      date,
      price,
      category,
      createdBy: req.user._id,
    };

    // Attach organization and set moderation status
    attachOrganization(eventData, req);
    
    if (req.organization && req.organization.autoPublish) {
      eventData.moderationStatus = 'approved';
      eventData.isPublished = true;
      eventData.publishedAt = new Date();
    } else if (req.organization) {
      eventData.moderationStatus = 'pending';
      eventData.isPublished = false;
    } else {
      eventData.moderationStatus = 'approved';
      eventData.isPublished = true;
    }

    const event = await Event.create(eventData);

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
    
    // Track who updated
    event.updatedBy = req.user._id;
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
    const { page = 1, limit = 1000, search, genre, isActive } = req.query;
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
    const { page = 1, limit = 1000, search, category, isActive } = req.query;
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
    const { page = 1, limit = 1000, search, category, isActive } = req.query;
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

// ─── GET ADMIN PERMISSIONS ────────────────────────────────────────────────────

exports.getAdminPermissions = async (req, res) => {
  try {
    console.log('🔍 getAdminPermissions called');
    console.log('🔍 req.user type:', req.user.constructor.name);
    console.log('🔍 req.user._doc:', req.user._doc);
    console.log('🔍 req.user.toObject:', typeof req.user.toObject);

    // If admin doesn't have adminType, default to super_admin for backward compatibility
    const adminType = req.user.adminType || 'super_admin';
    console.log('🔍 Using adminType:', adminType);

    // Convert Mongoose document to plain object
    const userObj = req.user.toObject ? req.user.toObject() : req.user;
    console.log('🔍 userObj after conversion:', {
      role: userObj.role,
      adminType: userObj.adminType,
    });

    // Create a clean user object with adminType
    const cleanUser = {
      role: userObj.role,
      adminType: adminType,
    };
    console.log('🔍 cleanUser:', cleanUser);

    const permissions = getUserPermissions(cleanUser);
    const accessibleResources = getAccessibleResources(cleanUser);

    console.log('🔍 permissions:', permissions);
    console.log('🔍 accessibleResources:', accessibleResources);

    const response = {
      adminType,
      permissions,
      accessibleResources,
      displayName: getAdminTypeDisplayName(adminType),
    };

    console.log('🔍 Sending response:', JSON.stringify(response, null, 2));

    return res.status(200).json(response);
  } catch (error) {
    console.error('❌ Error in getAdminPermissions:', error);
    return handleError(res, error, 'getAdminPermissions');
  }
};

// Helper function to get display name for admin type
const getAdminTypeDisplayName = (adminType) => {
  const displayNames = {
    super_admin: 'Super Administrator',
    movie_admin: 'Movie Administrator',
    event_admin: 'Event Administrator',
    dining_admin: 'Dining Administrator',
    play_admin: 'Play Administrator',
    sport_admin: 'Sport Administrator',
    activity_admin: 'Activity Administrator',
  };
  return displayNames[adminType] || adminType;
};

// ─── DASHBOARD STATS (FILTERED BY ADMIN TYPE) ────────────────────────────────

exports.getDashboardStats = async (req, res) => {
  try {
    console.log('🔍 getDashboardStats called');
    
    // If admin doesn't have adminType, default to super_admin for backward compatibility
    const adminType = req.user.adminType || 'super_admin';
    
    // Convert Mongoose document to plain object
    const userObj = req.user.toObject ? req.user.toObject() : req.user;
    
    // Create clean user object
    const cleanUser = {
      role: userObj.role,
      adminType: adminType,
    };
    
    console.log('🔍 Getting accessible resources for:', cleanUser);
    const accessibleResources = getAccessibleResources(cleanUser);
    console.log('🔍 Accessible resources:', accessibleResources);

    // Initialize stats object
    const stats = {
      adminType,
      displayName: getAdminTypeDisplayName(adminType),
      accessibleResources,
    };

    // Fetch stats based on admin permissions
    const promises = [];
    
    if (accessibleResources.includes('movies')) {
      promises.push(
        Movie.countDocuments().then(count => ({ totalMovies: count })),
        Movie.countDocuments({ isActive: true }).then(count => ({ activeMovies: count }))
      );
    }
    
    if (accessibleResources.includes('events')) {
      promises.push(
        Event.countDocuments().then(count => ({ totalEvents: count })),
        Event.countDocuments({ isActive: true }).then(count => ({ activeEvents: count }))
      );
    }
    
    if (accessibleResources.includes('dining')) {
      promises.push(
        Dining.countDocuments().then(count => ({ totalDining: count })),
        Dining.countDocuments({ isActive: true }).then(count => ({ activeDining: count }))
      );
    }
    
    if (accessibleResources.includes('plays')) {
      promises.push(
        Play.countDocuments().then(count => ({ totalPlays: count })),
        Play.countDocuments({ isActive: true }).then(count => ({ activePlays: count }))
      );
    }
    
    if (accessibleResources.includes('sports')) {
      promises.push(
        Sport.countDocuments().then(count => ({ totalSports: count })),
        Sport.countDocuments({ isActive: true }).then(count => ({ activeSports: count }))
      );
    }
    
    if (accessibleResources.includes('activities')) {
      promises.push(
        Activity.countDocuments().then(count => ({ totalActivities: count })),
        Activity.countDocuments({ isActive: true }).then(count => ({ activeActivities: count }))
      );
    }

    // Super admin can see user stats
    if (adminType === 'super_admin') {
      promises.push(
        User.countDocuments().then(count => ({ totalUsers: count })),
        User.countDocuments({ isVerified: true }).then(count => ({ verifiedUsers: count }))
      );
    }

    const results = await Promise.all(promises);
    
    // Merge all results into stats object
    results.forEach(result => {
      Object.assign(stats, result);
    });

    // Calculate totals for accessible resources
    let totalContent = 0;
    let totalActive = 0;

    if (stats.totalMovies !== undefined) {
      totalContent += stats.totalMovies;
      totalActive += stats.activeMovies || 0;
    }
    if (stats.totalEvents !== undefined) {
      totalContent += stats.totalEvents;
      totalActive += stats.activeEvents || 0;
    }
    if (stats.totalDining !== undefined) {
      totalContent += stats.totalDining;
      totalActive += stats.activeDining || 0;
    }
    if (stats.totalPlays !== undefined) {
      totalContent += stats.totalPlays;
      totalActive += stats.activePlays || 0;
    }
    if (stats.totalSports !== undefined) {
      totalContent += stats.totalSports;
      totalActive += stats.activeSports || 0;
    }
    if (stats.totalActivities !== undefined) {
      totalContent += stats.totalActivities;
      totalActive += stats.activeActivities || 0;
    }

    stats.totalContent = totalContent;
    stats.totalActive = totalActive;

    // Add verification rate for super admin
    if (stats.totalUsers !== undefined) {
      stats.verificationRate = stats.totalUsers > 0 
        ? Math.round((stats.verifiedUsers / stats.totalUsers) * 100) 
        : 0;
    }

    // Generate analytics data for accessible resources
    if (totalContent > 0) {
      // Calculate peak hours (mock data based on typical patterns)
      stats.peakHours = [
        { hour: '10AM', viewers: Math.floor(Math.random() * 500) + 200 },
        { hour: '12PM', viewers: Math.floor(Math.random() * 800) + 400 },
        { hour: '2PM', viewers: Math.floor(Math.random() * 600) + 300 },
        { hour: '4PM', viewers: Math.floor(Math.random() * 700) + 350 },
        { hour: '6PM', viewers: Math.floor(Math.random() * 1200) + 800 },
        { hour: '8PM', viewers: Math.floor(Math.random() * 1500) + 1000 },
        { hour: '10PM', viewers: Math.floor(Math.random() * 900) + 500 },
      ];

      // Calculate weekly trend (mock data)
      stats.weeklyTrend = [
        { day: 'Mon', bookings: Math.floor(Math.random() * 200) + 100 },
        { day: 'Tue', bookings: Math.floor(Math.random() * 200) + 100 },
        { day: 'Wed', bookings: Math.floor(Math.random() * 250) + 150 },
        { day: 'Thu', bookings: Math.floor(Math.random() * 300) + 200 },
        { day: 'Fri', bookings: Math.floor(Math.random() * 500) + 300 },
        { day: 'Sat', bookings: Math.floor(Math.random() * 600) + 400 },
        { day: 'Sun', bookings: Math.floor(Math.random() * 500) + 350 },
      ];

      // Category breakdown (only for accessible resources)
      const categoryBreakdown = [];
      if (stats.totalMovies !== undefined) {
        categoryBreakdown.push({
          category: 'Movies',
          count: stats.totalMovies,
          percentage: Math.round((stats.totalMovies / totalContent) * 100),
        });
      }
      if (stats.totalEvents !== undefined) {
        categoryBreakdown.push({
          category: 'Events',
          count: stats.totalEvents,
          percentage: Math.round((stats.totalEvents / totalContent) * 100),
        });
      }
      if (stats.totalDining !== undefined) {
        categoryBreakdown.push({
          category: 'Dining',
          count: stats.totalDining,
          percentage: Math.round((stats.totalDining / totalContent) * 100),
        });
      }
      if (stats.totalPlays !== undefined) {
        categoryBreakdown.push({
          category: 'Plays',
          count: stats.totalPlays,
          percentage: Math.round((stats.totalPlays / totalContent) * 100),
        });
      }
      if (stats.totalSports !== undefined) {
        categoryBreakdown.push({
          category: 'Sports',
          count: stats.totalSports,
          percentage: Math.round((stats.totalSports / totalContent) * 100),
        });
      }
      if (stats.totalActivities !== undefined) {
        categoryBreakdown.push({
          category: 'Activities',
          count: stats.totalActivities,
          percentage: Math.round((stats.totalActivities / totalContent) * 100),
        });
      }

      stats.categoryBreakdown = categoryBreakdown;
    }

    console.log('🔍 Returning stats:', JSON.stringify(stats, null, 2));
    return res.status(200).json({ stats });
  } catch (error) {
    return handleError(res, error, 'getDashboardStats');
  }
};
