require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./src/models/Movie');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected for updating ratings');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

// Sample IMDB ratings for the movies
const movieRatings = {
  "Dune: Part Two": 8.8,
  "Oppenheimer": 8.4,
  "Spider-Man: Across the Spider-Verse": 8.7,
  "John Wick: Chapter 4": 7.7,
  "The Batman": 7.8,
  "Top Gun: Maverick": 8.3,
  "Avatar: The Way of Water": 7.6,
  "RRR": 7.9,
  "Brahmastra Part One: Shiva": 5.6,
  "KGF Chapter 2": 8.4,
  "Pushpa: The Rise": 7.6,
  "Scream VI": 6.5
};

const updateRatings = async () => {
  try {
    await connectDB();
    
    console.log('🔄 Updating movie ratings...');
    
    for (const [title, imdbRating] of Object.entries(movieRatings)) {
      const result = await Movie.updateOne(
        { title: title },
        { $set: { imdbRating: imdbRating } }
      );
      
      if (result.matchedCount > 0) {
        console.log(`✅ Updated "${title}" with rating ${imdbRating}`);
      } else {
        console.log(`⚠️  Movie "${title}" not found`);
      }
    }
    
    console.log('\n🎉 All ratings updated successfully!');
    
  } catch (error) {
    console.error('❌ Error updating ratings:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed.');
    process.exit(0);
  }
};

updateRatings();