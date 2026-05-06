const Sport = require('../../models/Sport');

// Get all sports with filters
exports.getSports = async (req, res) => {
  try {
    const { city, category, search, limit = 50 } = req.query;

    const filter = { isActive: true };
    
    if (city) filter.city = city;
    if (category && category !== 'All') filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const sports = await Sport.find(filter)
      .limit(parseInt(limit))
      .sort({ date: 1 }); // Sort by date ascending (upcoming first)

    res.json({
      success: true,
      count: sports.length,
      data: sports
    });
  } catch (error) {
    console.error('Error fetching sports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch sports'
    });
  }
};

// Get single sport by ID
exports.getSportById = async (req, res) => {
  try {
    const sport = await Sport.findById(req.params.id);

    if (!sport) {
      return res.status(404).json({
        success: false,
        error: 'Sport event not found'
      });
    }

    res.json({
      success: true,
      data: sport
    });
  } catch (error) {
    console.error('Error fetching sport:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch sport event'
    });
  }
};

// Create new sport (admin only)
exports.createSport = async (req, res) => {
  try {
    const sport = await Sport.create(req.body);

    res.status(201).json({
      success: true,
      data: sport
    });
  } catch (error) {
    console.error('Error creating sport:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to create sport event'
    });
  }
};

// Update sport (admin only)
exports.updateSport = async (req, res) => {
  try {
    const sport = await Sport.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!sport) {
      return res.status(404).json({
        success: false,
        error: 'Sport event not found'
      });
    }

    res.json({
      success: true,
      data: sport
    });
  } catch (error) {
    console.error('Error updating sport:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to update sport event'
    });
  }
};

// Delete sport (admin only)
exports.deleteSport = async (req, res) => {
  try {
    const sport = await Sport.findByIdAndDelete(req.params.id);

    if (!sport) {
      return res.status(404).json({
        success: false,
        error: 'Sport event not found'
      });
    }

    res.json({
      success: true,
      message: 'Sport event deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting sport:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete sport event'
    });
  }
};
