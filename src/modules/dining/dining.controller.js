const Dining = require('../../models/Dining');

const handleError = (res, error, context = '') => {
  console.error(`[Dining Public${context ? ` – ${context}` : ''}]`, error);
  return res.status(500).json({ error: error.message || 'Internal server error.' });
};

// GET /api/dining
exports.getDining = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, cuisine } = req.query;

    const query = { isActive: true };
    if (search) query.name = { $regex: search, $options: 'i' };
    if (cuisine && cuisine !== 'All') query.cuisine = cuisine;

    const dining = await Dining.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-createdBy');

    const count = await Dining.countDocuments(query);

    return res.status(200).json({
      success: true,
      dining,
      totalPages: Math.ceil(count / limit),
      currentPage: Number(page),
      total: count,
    });
  } catch (error) {
    return handleError(res, error, 'getDining');
  }
};

// GET /api/dining/:id
exports.getDiningById = async (req, res) => {
  try {
    const venue = await Dining.findOne({ _id: req.params.id, isActive: true });
    if (!venue) return res.status(404).json({ error: 'Dining venue not found.' });
    return res.status(200).json({ dining: venue });
  } catch (error) {
    return handleError(res, error, 'getDiningById');
  }
};
