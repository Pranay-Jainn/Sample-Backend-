const mongoose = require('mongoose');

const diningSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Restaurant name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    image: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    cuisine: {
      type: String,
      enum: ['Indian', 'Chinese', 'Italian', 'Mexican', 'Continental', 'Fast Food', 'Cafe', 'Japanese', 'Thai', 'Other'],
      default: 'Other',
    },
    priceRange: {
      type: String,
      enum: ['$', '$$', '$$$', '$$$$'],
      default: '$$',
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    openingHours: {
      type: String,
      trim: true,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

diningSchema.index({ name: 1 });
diningSchema.index({ cuisine: 1 });
diningSchema.index({ location: 1 });
diningSchema.index({ isActive: 1 });

const Dining = mongoose.model('Dining', diningSchema);

module.exports = Dining;
