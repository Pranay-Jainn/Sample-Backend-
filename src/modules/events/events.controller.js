const Event = require('../../models/Event');

const handleError = (res, error, context = '') => {
  console.error(`[Events Public${context ? ` – ${context}` : ''}]`, error);
  return res.status(500).json({ error: error.message || 'Internal server error.' });
};

// GET /api/events
exports.getEvents = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, category } = req.query;

    const query = { isActive: true };
    if (search) query.title = { $regex: search, $options: 'i' };
    if (category && category !== 'All') query.category = category;

    const events = await Event.find(query)
      .sort({ date: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-createdBy');

    const count = await Event.countDocuments(query);

    return res.status(200).json({
      success: true,
      events,
      totalPages: Math.ceil(count / limit),
      currentPage: Number(page),
      total: count,
    });
  } catch (error) {
    return handleError(res, error, 'getEvents');
  }
};

// GET /api/events/:id
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, isActive: true });
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    return res.status(200).json({ event });
  } catch (error) {
    return handleError(res, error, 'getEventById');
  }
};
