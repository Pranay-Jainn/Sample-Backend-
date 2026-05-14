const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    poster: {
      type: String,
      required: [true, 'Poster URL is required'],
      trim: true,
    },
    trailerUrl: {
      type: String,
      trim: true,
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be at least 1 minute'],
    },
    genre: {
      type: [String],
      required: [true, 'At least one genre is required'],
      validate: {
        validator: function(v) {
          return v && v.length > 0;
        },
        message: 'At least one genre is required',
      },
    },
    language: {
      type: [String],
      required: [true, 'At least one language is required'],
      validate: {
        validator: function(v) {
          return v && v.length > 0;
        },
        message: 'At least one language is required',
      },
    },
    releaseDate: {
      type: Date,
      required: [true, 'Release date is required'],
    },
    rating: {
      type: String,
      enum: ['U', 'UA', 'A', 'R', 'PG', 'PG-13'],
      default: 'UA',
    },
    imdbRating: {
      type: Number,
      min: [0, 'Rating cannot be less than 0'],
      max: [10, 'Rating cannot be more than 10'],
      default: 7.5,
    },
    // OTT + Booking Hybrid Fields
    releaseType: {
      type: String,
      enum: ['theatre', 'ott', 'both'],
      default: 'theatre',
      required: true,
    },
    isNowShowing: {
      type: Boolean,
      default: true,
    },
    ottPlatformUrl: {
      type: String,
      trim: true,
    },
    cast: {
      type: [String],
      default: [],
    },
    director: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    
    // ─── OWNERSHIP & ORGANIZATION (Multi-tenant architecture) ────────────────────
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      // Optional for backward compatibility with existing movies
      // Will be required for new movies after migration
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // Track who last updated this movie
    },
    
    // ─── MODERATION & PUBLISHING ─────────────────────────────────────────────────
    moderationStatus: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'rejected'],
      default: 'approved', // Default to approved for backward compatibility
      index: true,
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    moderatedAt: {
      type: Date,
    },
    moderationNotes: {
      type: String,
      trim: true,
      maxlength: [500, 'Moderation notes cannot exceed 500 characters'],
    },
    publishedAt: {
      type: Date,
    },
    isPublished: {
      type: Boolean,
      default: true, // Default to published for backward compatibility
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
movieSchema.index({ title: 1 });
movieSchema.index({ genre: 1 });
movieSchema.index({ releaseDate: -1 });
movieSchema.index({ isActive: 1 });
// NEW: Multi-tenant indexes
movieSchema.index({ organization: 1, isActive: 1 }); // Query org's active movies
movieSchema.index({ organization: 1, createdAt: -1 }); // Query org's movies by date
movieSchema.index({ organization: 1, moderationStatus: 1 }); // Query org's movies by moderation
movieSchema.index({ moderationStatus: 1, createdAt: -1 }); // Super admin moderation queue

const Movie = mongoose.model('Movie', movieSchema);

module.exports = Movie;
