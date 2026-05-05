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

// Indexes
movieSchema.index({ title: 1 });
movieSchema.index({ genre: 1 });
movieSchema.index({ releaseDate: -1 });
movieSchema.index({ isActive: 1 });

const Movie = mongoose.model('Movie', movieSchema);

module.exports = Movie;
