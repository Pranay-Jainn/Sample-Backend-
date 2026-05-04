require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./src/models/Movie');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

const testMovieApi = async () => {
  try {
    await connectDB();
    
    // Get first movie
    const movie = await Movie.findOne({ isActive: true }).select('-createdBy -__v');
    
    if (movie) {
      console.log('🎬 Sample Movie ID:', movie._id);
      console.log('📝 Movie Title:', movie.title);
      console.log('🔗 Test URL: http://localhost:3000/movie/' + movie._id);
    } else {
      console.log('❌ No movies found');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

testMovieApi();