require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./src/models/Movie');
const Event = require('./src/models/Event');
const Dining = require('./src/models/Dining');
const Play = require('./src/models/Play');
const Sport = require('./src/models/Sport');
const Activity = require('./src/models/Activity');
const User = require('./src/models/User');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Helper to get random item from array
const random = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Helper to get random number between min and max
const randomNum = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Helper to get random date in the future
const futureDate = (daysAhead) => {
  const date = new Date();
  date.setDate(date.getDate() + randomNum(1, daysAhead));
  return date;
};

// Helper to get random date in the past
const pastDate = (daysBack) => {
  const date = new Date();
  date.setDate(date.getDate() - randomNum(1, daysBack));
  return date;
};

const seedMovies = async (adminId) => {
  console.log('\n🎬 Seeding Movies...');
  
  const movieTitles = [
    'The Quantum Paradox', 'Shadows of Tomorrow', 'Eternal Sunshine', 'The Last Frontier',
    'Midnight in Paris', 'The Grand Budapest Hotel', 'Inception Dreams', 'Interstellar Journey',
    'The Dark Knight Returns', 'Pulp Fiction Reloaded', 'The Shawshank Redemption 2',
    'Forrest Gump Legacy', 'The Matrix Resurrections', 'Fight Club Revolution',
    'The Godfather Chronicles', 'Schindler\'s List Remembered', 'The Lord of the Rings: New Age',
    'Star Wars: The Final Chapter', 'Jurassic World: Dominion', 'Avatar: The Next Generation',
    'Titanic: The Untold Story', 'The Avengers: Endgame 2', 'Spider-Man: No Way Back',
    'Black Panther: Forever'
  ];

  const genres = ['Action', 'Drama', 'Comedy', 'Thriller', 'Sci-Fi', 'Romance', 'Horror', 'Adventure'];
  const languages = ['English', 'Hindi', 'Tamil', 'Telugu', 'Malayalam', 'Kannada'];
  const directors = ['Christopher Nolan', 'Steven Spielberg', 'Martin Scorsese', 'Quentin Tarantino', 'James Cameron'];
  const casts = [
    ['Tom Hanks', 'Leonardo DiCaprio', 'Brad Pitt'],
    ['Meryl Streep', 'Scarlett Johansson', 'Jennifer Lawrence'],
    ['Robert Downey Jr.', 'Chris Evans', 'Chris Hemsworth'],
    ['Denzel Washington', 'Morgan Freeman', 'Samuel L. Jackson'],
  ];

  const movies = [];
  for (let i = 0; i < 24; i++) {
    const isNowShowing = i < 18; // 18 active, 6 inactive
    movies.push({
      title: movieTitles[i] || `Movie ${i + 1}`,
      description: `An epic tale of adventure, drama, and excitement that will keep you on the edge of your seat. This masterpiece combines stunning visuals with a compelling storyline.`,
      poster: `https://picsum.photos/seed/movie${i}/400/600`,
      trailerUrl: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`,
      duration: randomNum(90, 180),
      genre: [random(genres), random(genres)],
      language: [random(languages)],
      releaseDate: isNowShowing ? pastDate(30) : futureDate(60),
      rating: random(['U', 'UA', 'A', 'PG', 'PG-13']), // Certification rating
      imdbRating: parseFloat((Math.random() * 3 + 6).toFixed(1)), // 6.0 to 9.0
      releaseType: i < 20 ? 'theatre' : 'ott',
      isNowShowing: isNowShowing,
      ottPlatformUrl: i >= 20 ? 'https://netflix.com' : undefined,
      cast: random(casts),
      director: random(directors),
      isActive: i < 18,
      createdBy: adminId,
    });
  }

  await Movie.deleteMany({});
  await Movie.insertMany(movies);
  console.log(`✅ Seeded ${movies.length} movies (${movies.filter(m => m.isActive).length} active)`);
};

const seedEvents = async (adminId) => {
  console.log('\n🎉 Seeding Events...');
  
  const eventTitles = [
    'Summer Music Festival', 'Tech Conference 2024', 'Food & Wine Expo',
    'Art Gallery Opening', 'Comedy Night Live', 'Jazz in the Park',
    'Startup Pitch Competition', 'Fashion Week Gala', 'Book Fair 2024',
    'Gaming Convention', 'Film Festival', 'Charity Gala Night'
  ];

  const categories = ['Music', 'Comedy', 'Sports', 'Theatre', 'Workshop', 'Other']; // Valid enum values
  const locations = ['Phoenix Marketcity', 'Jaipur Exhibition Center', 'JLN Stadium', 'Albert Hall', 'City Palace', 'Jawahar Kala Kendra'];

  const events = [];
  for (let i = 0; i < 12; i++) {
    const isActive = i < 8; // 8 active, 4 inactive
    events.push({
      title: eventTitles[i] || `Event ${i + 1}`,
      description: `Join us for an unforgettable experience! This event brings together the best in entertainment for a day of fun, networking, and memorable moments.`,
      image: `https://picsum.photos/seed/event${i}/800/400`,
      location: random(locations),
      date: futureDate(90),
      price: randomNum(299, 2999),
      category: random(categories),
      isActive: isActive,
      createdBy: adminId,
    });
  }

  await Event.deleteMany({});
  await Event.insertMany(events);
  console.log(`✅ Seeded ${events.length} events (${events.filter(e => e.isActive).length} active)`);
};

const seedDining = async (adminId) => {
  console.log('\n🍽️ Seeding Dining...');
  
  const restaurantNames = [
    'The Royal Thali', 'Spice Garden', 'Café Delight', 'Urban Kitchen',
    'The Curry House', 'Bistro 21', 'Tandoor Nights', 'Fusion Flavors',
    'The Green Leaf', 'Ocean Pearl', 'Mountain View Café', 'Sunset Grill',
    'The Breakfast Club', 'Pizza Paradise', 'Sushi Station'
  ];

  const cuisines = ['Indian', 'Chinese', 'Italian', 'Mexican', 'Continental', 'Fast Food', 'Cafe', 'Japanese', 'Thai', 'Other'];
  const priceRanges = ['$', '$$', '$$$', '$$$$'];
  const locations = ['C-Scheme', 'MI Road', 'Malviya Nagar', 'Vaishali Nagar', 'Mansarovar', 'Raja Park'];

  const dining = [];
  for (let i = 0; i < 15; i++) {
    const isActive = i < 10; // 10 active, 5 inactive
    dining.push({
      name: restaurantNames[i] || `Restaurant ${i + 1}`,
      description: `Experience authentic ${random(cuisines)} cuisine in a warm and inviting atmosphere. Our chefs prepare each dish with the finest ingredients and traditional recipes.`,
      image: `https://picsum.photos/seed/dining${i}/800/500`,
      location: random(locations),
      cuisine: random(cuisines),
      priceRange: random(priceRanges),
      rating: (Math.random() * 1.5 + 3.5).toFixed(1), // 3.5 to 5.0
      openingHours: '11:00 AM - 11:00 PM',
      tags: ['Family Friendly', 'Outdoor Seating', 'Takeaway Available'],
      isActive: isActive,
      createdBy: adminId,
    });
  }

  await Dining.deleteMany({});
  await Dining.insertMany(dining);
  console.log(`✅ Seeded ${dining.length} dining venues (${dining.filter(d => d.isActive).length} active)`);
};

const seedPlays = async (adminId) => {
  console.log('\n🎭 Seeding Plays...');
  
  const playTitles = [
    'Romeo and Juliet', 'Hamlet: The Modern Tale', 'A Midsummer Night\'s Dream',
    'The Merchant of Venice', 'Macbeth Reimagined', 'The Tempest'
  ];

  const genres = ['Drama', 'Comedy', 'Musical', 'Classic', 'Thriller', 'Historical', 'Mystery', 'Fantasy', 'Crime'];
  const venues = ['Jawahar Kala Kendra', 'Ravindra Manch', 'Albert Hall', 'City Palace Auditorium'];
  const badges = ['Must Watch', 'Selling Fast', 'Critics Choice', 'Trending', 'Hot', null];

  const plays = [];
  for (let i = 0; i < 6; i++) {
    const isActive = i < 4; // 4 active, 2 inactive
    plays.push({
      title: playTitles[i] || `Play ${i + 1}`,
      image: `https://picsum.photos/seed/play${i}/800/600`,
      date: futureDate(60).toISOString().split('T')[0], // Format as YYYY-MM-DD
      location: random(venues),
      duration: `${randomNum(90, 150)} mins`,
      rating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
      reviews: randomNum(50, 500),
      price: randomNum(299, 999),
      genre: random(genres),
      badge: random(badges),
      tags: ['Live Performance', 'Theatre', 'Drama'],
      city: 'Jaipur',
      isActive: isActive,
    });
  }

  await Play.deleteMany({});
  await Play.insertMany(plays);
  console.log(`✅ Seeded ${plays.length} plays (${plays.filter(p => p.isActive).length} active)`);
};

const seedSports = async (adminId) => {
  console.log('\n⚽ Seeding Sports...');
  
  const sportEvents = [
    'IPL Cricket Match', 'Football Championship', 'Tennis Open',
    'Basketball League', 'Badminton Tournament', 'Marathon 2024',
    'Swimming Competition', 'Cycling Race'
  ];

  const categories = ['Cricket', 'Football', 'Kabaddi', 'Badminton', 'Tennis', 'Racing', 'Wrestling', 'Other'];
  const venues = ['SMS Stadium', 'Sawai Mansingh Indoor Stadium', 'JLN Stadium', 'KL Saini Hockey Stadium'];
  const badges = ['Hot', 'Trending', 'Selling Fast', 'Premium', null];

  const sports = [];
  for (let i = 0; i < 8; i++) {
    const isActive = i < 5; // 5 active, 3 inactive
    sports.push({
      title: sportEvents[i] || `Sport Event ${i + 1}`,
      image: `https://picsum.photos/seed/sport${i}/800/500`,
      date: futureDate(90).toISOString().split('T')[0],
      location: random(venues),
      category: categories[i] || random(categories),
      capacity: `${randomNum(5, 50)}K`,
      price: randomNum(199, 1999),
      rating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
      reviews: randomNum(100, 1000),
      badge: random(badges),
      tags: ['Live Sports', 'Stadium', 'Match'],
      city: 'Jaipur',
      isActive: isActive,
    });
  }

  await Sport.deleteMany({});
  await Sport.insertMany(sports);
  console.log(`✅ Seeded ${sports.length} sports events (${sports.filter(s => s.isActive).length} active)`);
};

const seedActivities = async (adminId) => {
  console.log('\n⚡ Seeding Activities...');
  
  const activityNames = [
    'Hot Air Balloon Ride', 'Desert Safari', 'Zip Lining Adventure',
    'Rock Climbing', 'Pottery Workshop', 'Cooking Class',
    'Yoga Retreat', 'Photography Tour', 'Heritage Walk',
    'Painting Workshop'
  ];

  const categories = ['Adventure', 'Water Sports', 'Trekking', 'Air Safaris', 'Camping', 'Sightseeing'];
  const difficulties = ['Easy', 'Moderate', 'Hard', 'Extreme'];
  const locations = ['Jaipur Outskirts', 'Nahargarh Fort', 'Amer Fort', 'City Center', 'Jal Mahal'];
  const badges = ['Must Try', 'Bestseller', 'Romantic', 'Trending', 'Popular Trek', null];

  const activities = [];
  for (let i = 0; i < 10; i++) {
    const isActive = i < 7; // 7 active, 3 inactive
    activities.push({
      title: activityNames[i] || `Activity ${i + 1}`,
      image: `https://picsum.photos/seed/activity${i}/800/500`,
      location: random(locations),
      duration: `${randomNum(1, 4)} hours`,
      rating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
      reviews: randomNum(50, 500),
      price: randomNum(499, 2999),
      category: random(categories),
      difficulty: random(difficulties),
      badge: random(badges),
      includes: ['Guide', 'Equipment', 'Refreshments'],
      city: 'Jaipur',
      isActive: isActive,
    });
  }

  await Activity.deleteMany({});
  await Activity.insertMany(activities);
  console.log(`✅ Seeded ${activities.length} activities (${activities.filter(a => a.isActive).length} active)`);
};

const main = async () => {
  await connectDB();
  
  try {
    console.log('🌱 Starting large dataset seeding...\n');
    
    // Get a super admin user to assign as creator
    let admin = await User.findOne({ role: 'admin', adminType: 'super_admin' });
    
    if (!admin) {
      console.log('⚠️  No super admin found, using first admin...');
      admin = await User.findOne({ role: 'admin' });
    }
    
    if (!admin) {
      console.log('❌ No admin user found! Please create an admin first.');
      process.exit(1);
    }
    
    console.log(`📝 Using admin: ${admin.email} (${admin.adminType || 'admin'})`);
    
    // Seed all collections
    await seedMovies(admin._id);
    await seedEvents(admin._id);
    await seedDining(admin._id);
    await seedPlays(admin._id);
    await seedSports(admin._id);
    await seedActivities(admin._id);
    
    console.log('\n✅ Large dataset seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   Movies:     24 (18 active)');
    console.log('   Events:     12 (8 active)');
    console.log('   Dining:     15 (10 active)');
    console.log('   Plays:      6 (4 active)');
    console.log('   Sports:     8 (5 active)');
    console.log('   Activities: 10 (7 active)');
    console.log('   ─────────────────────────');
    console.log('   Total:      75 items (52 active)');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
};

main();
