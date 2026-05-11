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
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

const getAdminUser = async () => {
  let adminUser = await User.findOne({ role: 'admin' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@nextix.com',
      password: 'password123',
      role: 'admin',
      adminType: 'super_admin', // NEW: Added admin type
      isVerified: true,
      isAdminVerified: true,
      phone: '1234567890'
    });
    console.log('✅ Created system admin user');
  }
  return adminUser._id;
};

const seedAll = async () => {
  try {
    await connectDB();
    const adminId = await getAdminUser();

    // Clear existing data (optional, but requested for 'more sample data')
    // await Movie.deleteMany({});
    // await Event.deleteMany({});
    // ... 

    console.log('🌱 Seeding Movies...');
    const movies = [
      { title: "Inception", description: "A thief who steals corporate secrets through use of dream-sharing technology.", poster: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=400&h=600&fit=crop", duration: 148, genre: ["Sci-Fi", "Action"], language: ["English"], releaseDate: new Date(), rating: "UA", releaseType: "ott", isNowShowing: false, createdBy: adminId },
      { title: "The Dark Knight", description: "Batman raises the stakes in his war on crime.", poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400&h=600&fit=crop", duration: 152, genre: ["Action", "Crime"], language: ["English"], releaseDate: new Date(), rating: "A", releaseType: "theatre", isNowShowing: true, createdBy: adminId },
      { title: "Interstellar", description: "A team of explorers travel through a wormhole in space.", poster: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=600&fit=crop", duration: 169, genre: ["Sci-Fi", "Drama"], language: ["English"], releaseDate: new Date(), rating: "UA", releaseType: "both", isNowShowing: true, createdBy: adminId },
      { title: "The Matrix", description: "A computer hacker learns from mysterious rebels about the true nature of his reality.", poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop", duration: 136, genre: ["Sci-Fi", "Action"], language: ["English"], releaseDate: new Date(), rating: "UA", releaseType: "ott", isNowShowing: false, createdBy: adminId },
      { title: "Pathaan", description: "An Indian spy takes on the leader of a mercenary group.", poster: "https://images.unsplash.com/photo-1534809027769-b00d750a6bac?w=400&h=600&fit=crop", duration: 146, genre: ["Action", "Thriller"], language: ["Hindi"], releaseDate: new Date(), rating: "UA", releaseType: "theatre", isNowShowing: true, createdBy: adminId },
    ];
    await Movie.insertMany(movies);

    console.log('🌱 Seeding Events...');
    const events = [
      { title: "Sunburn Festival", description: "Asia's biggest electronic music festival.", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&h=400&fit=crop", location: "Goa", date: new Date("2024-12-28"), price: 2999, category: "Music", createdBy: adminId },
      { title: "Comic Con India", description: "The greatest pop culture event in the country.", image: "https://images.unsplash.com/photo-1533488765986-dfa2a9939acd?w=800&h=400&fit=crop", location: "Mumbai", date: new Date("2024-11-15"), price: 899, category: "Other", createdBy: adminId },
      { title: "Arijit Singh Live", description: "The voice of a generation in a soulful night.", image: "https://images.unsplash.com/photo-1501386761578-eaa54b5c1f27?w=800&h=400&fit=crop", location: "Delhi", date: new Date("2024-10-10"), price: 1999, category: "Music", createdBy: adminId },
      { title: "IPL Fan Park", description: "Experience the magic of IPL on big screen.", image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&h=400&fit=crop", location: "Pune", date: new Date("2024-05-20"), price: 100, category: "Sports", createdBy: adminId },
    ];
    await Event.insertMany(events);

    console.log('🌱 Seeding Dining...');
    const dining = [
      { name: "The Rooftop Grill", description: "Fine dining with a view.", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=400&fit=crop", location: "Bandra, Mumbai", cuisine: "Continental", priceRange: "$$$", rating: 4.8, createdBy: adminId },
      { name: "Sushi World", description: "Authentic Japanese sushi experience.", image: "https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800&h=400&fit=crop", location: "Andheri, Mumbai", cuisine: "Japanese", priceRange: "$$", rating: 4.5, createdBy: adminId },
      { name: "Pasta House", description: "Homemade pasta and Italian delights.", image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&h=400&fit=crop", location: "CP, Delhi", cuisine: "Italian", priceRange: "$$", rating: 4.3, createdBy: adminId },
      { name: "Biryani Blues", description: "Spicy and aromatic biryanis.", image: "https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?w=800&h=400&fit=crop", location: "Gurgaon", cuisine: "Indian", priceRange: "$", rating: 4.6, createdBy: adminId },
    ];
    await Dining.insertMany(dining);

    console.log('🌱 Seeding Plays...');
    const plays = [
      { title: "Hamlet", image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=400&h=600&fit=crop", date: "Sun 20 June", location: "NCPA, Mumbai", duration: "3h 00m", price: 500, genre: "Drama", city: "Mumbai" },
      { title: "The Mousetrap", image: "https://images.unsplash.com/photo-1503095396549-807759c4bc0e?w=400&h=600&fit=crop", date: "Fri 12 July", location: "Prithvi Theatre", duration: "2h 15m", price: 350, genre: "Mystery", city: "Mumbai" },
      { title: "Mughal-e-Azam", image: "https://images.unsplash.com/photo-1594122230689-45899d9e6f69?w=400&h=600&fit=crop", date: "Sat 05 Aug", location: "Grand Theatre", duration: "2h 45m", price: 1200, genre: "Musical", city: "Mumbai" },
    ];
    await Play.insertMany(plays);

    console.log('🌱 Seeding Sports...');
    const sports = [
      { title: "IPL: MI vs CSK", image: "https://images.unsplash.com/photo-1531415074941-6ef21368a594?w=800&h=400&fit=crop", date: "Sat 22 May", location: "Wankhede Stadium", category: "Cricket", capacity: "33,000", price: 1500, city: "Mumbai" },
      { title: "ISL Final", image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop", date: "Sun 30 May", location: "Fatorda Stadium", category: "Football", capacity: "19,000", price: 500, city: "Goa" },
      { title: "Wimbledon Screening", image: "https://images.unsplash.com/photo-1622279457486-62dcc4a4bd13?w=800&h=400&fit=crop", date: "Sun 14 July", location: "Sports Bar", category: "Tennis", capacity: "200", price: 300, city: "Bangalore" },
    ];
    await Sport.insertMany(sports);

    console.log('🌱 Seeding Activities...');
    const activities = [
      { title: "Scuba Diving", image: "https://images.unsplash.com/photo-1544551763-47a0159f963f?w=800&h=400&fit=crop", location: "Malvan", duration: "4 Hours", price: 2500, category: "Water Sports", difficulty: "Moderate", city: "Malvan" },
      { title: "Hot Air Balloon", image: "https://images.unsplash.com/photo-1507608830384-3d23a120d442?w=800&h=400&fit=crop", location: "Lonavala", duration: "2 Hours", price: 6000, category: "Air Safaris", difficulty: "Easy", city: "Lonavala" },
      { title: "Valley Crossing", image: "https://images.unsplash.com/photo-1533669944398-994444e74ff5?w=800&h=400&fit=crop", location: "Matheran", duration: "1 Hour", price: 800, category: "Adventure", difficulty: "Moderate", city: "Matheran" },
    ];
    await Activity.insertMany(activities);

    console.log('✅ Seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedAll();
