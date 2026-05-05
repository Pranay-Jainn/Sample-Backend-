// Quick script to list all movies
require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./src/models/Movie');
const User = require('./src/models/User'); // Import User model

const listMovies = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const movies = await Movie.find({}).populate('createdBy', 'name email');
    
    console.log(`Found ${movies.length} movie(s):\n`);
    
    movies.forEach((movie, index) => {
      console.log(`${index + 1}. ${movie.title}`);
      console.log(`   Poster: ${movie.poster}`);
      console.log(`   Genre: ${movie.genre.join(', ')}`);
      console.log(`   Duration: ${movie.duration} min`);
      console.log(`   Language: ${movie.language.join(', ')}`);
      console.log(`   Release Date: ${movie.releaseDate.toISOString().split('T')[0]}`);
      console.log(`   Active: ${movie.isActive}`);
      console.log(`   Created By: ${movie.createdBy?.name || 'Unknown'}`);
      console.log(`   Created At: ${movie.createdAt}`);
      console.log('');
    });

    await mongoose.connection.close();
    console.log('✅ Connection closed');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

listMovies();
