const Play = require('../../models/Play');

// Get all plays with filters
exports.getPlays = async (req, res) => {
  try {
    const { city, genre, search, limit = 50 } = req.query;

    const filter = { isActive: true };
    
    if (city) filter.city = city;
    if (genre && genre !== 'All') filter.genre = genre;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const plays = await Play.find(filter)
      .limit(parseInt(limit))
      .sort({ rating: -1, reviews: -1 });

    res.json({
      success: true,
      count: plays.length,
      data: plays
    });
  } catch (error) {
    console.error('Error fetching plays:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch plays'
    });
  }
};

// Get single play by ID
exports.getPlayById = async (req, res) => {
  try {
    const play = await Play.findById(req.params.id);

    if (!play) {
      return res.status(404).json({
        success: false,
        error: 'Play not found'
      });
    }

    res.json({
      success: true,
      data: play
    });
  } catch (error) {
    console.error('Error fetching play:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch play'
    });
  }
};

// Create new play (admin only)
exports.createPlay = async (req, res) => {
  try {
    const play = await Play.create(req.body);

    res.status(201).json({
      success: true,
      data: play
    });
  } catch (error) {
    console.error('Error creating play:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to create play'
    });
  }
};

// Update play (admin only)
exports.updatePlay = async (req, res) => {
  try {
    const play = await Play.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!play) {
      return res.status(404).json({
        success: false,
        error: 'Play not found'
      });
    }

    res.json({
      success: true,
      data: play
    });
  } catch (error) {
    console.error('Error updating play:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to update play'
    });
  }
};

// Delete play (admin only)
exports.deletePlay = async (req, res) => {
  try {
    const play = await Play.findByIdAndDelete(req.params.id);

    if (!play) {
      return res.status(404).json({
        success: false,
        error: 'Play not found'
      });
    }

    res.json({
      success: true,
      message: 'Play deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting play:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete play'
    });
  }
};
