// Script to fix broken image URLs
require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./src/models/Movie');
const User = require('./src/models/User');

const fixImages = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Fix "example" movie - has Unsplash photo URL instead of direct image
    const exampleMovie = await Movie.findOne({ title: 'example' });
    if (exampleMovie) {
      exampleMovie.poster = 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=600&fit=crop';
      await exampleMovie.save();
      console.log('✅ Fixed "example" movie poster');
    }

    // Fix "Dhurandhar" movie - has HTTP instead of HTTPS
    const dhurandharMovie = await Movie.findOne({ title: 'Dhurandhar' });
    if (dhurandharMovie) {
      // Use a proper movie poster from Unsplash
      dhurandharMovie.poster = 'https://images.unsplash.com/photo-1594908900066-3f47337549d8?w=400&h=600&fit=crop';
      await dhurandharMovie.save();
      console.log('✅ Fixed "Dhurandhar" movie poster');
    }

    console.log('\n✅ All broken images fixed!');
    await mongoose.connection.close();
    console.log('✅ Connection closed');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

fixImages();
