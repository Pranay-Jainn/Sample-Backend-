require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./src/models/Movie');
const User = require('./src/models/User');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected for seeding');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

// Create or get admin user for seeding
const getAdminUser = async () => {
  let adminUser = await User.findOne({ email: 'admin@nextix.com' });
  
  if (!adminUser) {
    adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@nextix.com',
      password: 'dummy_password_for_seeding',
      role: 'admin',
      adminType: 'super_admin', // NEW: Added admin type
      isVerified: true,
      isAdminVerified: true,
      phone: '1234567890'
    });
    console.log('✅ Created admin user for seeding');
  }
  
  return adminUser._id;
};

// Sample movies data
const sampleMovies = [
  {
    title: "Dune: Part Two",
    description: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
    poster: "https://images.unsplash.com/photo-1534809027769-b00d750a6bac?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=Way9Dexny3w",
    duration: 166,
    genre: ["Sci-Fi", "Adventure", "Drama"],
    language: ["English"],
    releaseDate: new Date("2024-03-01"),
    rating: "PG-13",
    isActive: true
  },
  {
    title: "Oppenheimer",
    description: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
    poster: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=uYPbbksJxIg",
    duration: 180,
    genre: ["Biography", "Drama", "History"],
    language: ["English"],
    releaseDate: new Date("2023-07-21"),
    rating: "R",
    isActive: true
  },
  {
    title: "Spider-Man: Across the Spider-Verse",
    description: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.",
    poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=cqGjhVJWtEg",
    duration: 140,
    genre: ["Animation", "Action", "Adventure"],
    language: ["English"],
    releaseDate: new Date("2023-06-02"),
    rating: "PG",
    isActive: true
  },
  {
    title: "John Wick: Chapter 4",
    description: "John Wick uncovers a path to defeating The High Table. But before he can earn his freedom, Wick must face off against a new enemy.",
    poster: "https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=qEVUtrk8_B4",
    duration: 169,
    genre: ["Action", "Crime", "Thriller"],
    language: ["English"],
    releaseDate: new Date("2023-03-24"),
    rating: "R",
    isActive: true
  },
  {
    title: "The Batman",
    description: "When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption.",
    poster: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=mqqft2x_Aa4",
    duration: 176,
    genre: ["Action", "Crime", "Drama"],
    language: ["English"],
    releaseDate: new Date("2022-03-04"),
    rating: "PG-13",
    isActive: true
  },
  {
    title: "Top Gun: Maverick",
    description: "After thirty years, Maverick is still pushing the envelope as a top naval aviator, but must confront ghosts of his past.",
    poster: "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=qSqVVswa420",
    duration: 130,
    genre: ["Action", "Drama"],
    language: ["English"],
    releaseDate: new Date("2022-05-27"),
    rating: "PG-13",
    isActive: true
  },
  {
    title: "Avatar: The Way of Water",
    description: "Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. When a familiar threat returns, Jake must work with Neytiri.",
    poster: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=d9MyW72ELq0",
    duration: 192,
    genre: ["Action", "Adventure", "Fantasy"],
    language: ["English"],
    releaseDate: new Date("2022-12-16"),
    rating: "PG-13",
    isActive: true
  },
  {
    title: "RRR",
    description: "A fearless revolutionary and an officer in the British force, who once shared a deep bond, decide to join forces and chart out an inspirational path of freedom against the despotic rule.",
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=f_vbAtFSEc0",
    duration: 187,
    genre: ["Action", "Drama"],
    language: ["Telugu", "Hindi", "English"],
    releaseDate: new Date("2022-03-25"),
    rating: "UA",
    isActive: true
  },
  {
    title: "Brahmastra Part One: Shiva",
    description: "A DJ with superpowers and his ladylove embark on a mission to protect the Brahmastra, a weapon of enormous energy, from dark forces closing in on them.",
    poster: "https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=BUjXzrgntcY",
    duration: 167,
    genre: ["Action", "Adventure", "Fantasy"],
    language: ["Hindi", "English"],
    releaseDate: new Date("2022-09-09"),
    rating: "UA",
    isActive: true
  },
  {
    title: "KGF Chapter 2",
    description: "The blood-soaked land of Kolar Gold Fields (KGF) has a new overlord now - Rocky, whose name strikes fear in the heart of his foes.",
    poster: "https://images.unsplash.com/photo-1616530940355-351fabd9524b?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    trailerUrl: "https://www.youtube.com/watch?v=JKa05nyUmuQ",
    duration: 168,
    genre: ["Action", "Crime", "Drama"],
    language: ["Kannada", "Hindi", "English"],
    releaseDate: new Date("2022-04-14"),
    rating: "A",
    isActive: true
  },
  {
    title: "Pushpa: The Rise",
    description: "Violence erupts between red sandalwood smugglers and the police charged with bringing down their organization in the Seshachalam forests of South India.",
    poster: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=pKctjlxbFDQ",
    duration: 179,
    genre: ["Action", "Crime", "Drama"],
    language: ["Telugu", "Hindi"],
    releaseDate: new Date("2021-12-17"),
    rating: "A",
    isActive: true
  },
  {
    title: "Scream VI",
    description: "The survivors of the Ghostface killings leave Woodsboro behind and start a fresh chapter in New York City.",
    poster: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop",
    trailerUrl: "https://www.youtube.com/watch?v=h74AXqw4Opc",
    duration: 123,
    genre: ["Horror", "Mystery", "Thriller"],
    language: ["English"],
    releaseDate: new Date("2023-03-10"),
    rating: "R",
    isActive: true
  }
];

// Seed function
const seedMovies = async () => {
  try {
    await connectDB();
    
    console.log('🌱 Starting to seed movies...');
    
    // Check if movies already exist
    const existingCount = await Movie.countDocuments();
    console.log(`📊 Current movies in database: ${existingCount}`);
    
    if (existingCount > 1) {
      console.log('🎬 Movies already exist. Skipping seed...');
      console.log('💡 If you want to re-seed, delete existing movies first.');
      process.exit(0);
    }
    
    // Get admin user ID
    const adminUserId = await getAdminUser();
    
    // Add createdBy to all movies
    const moviesWithCreator = sampleMovies.map(movie => ({
      ...movie,
      createdBy: adminUserId
    }));
    
    // Insert sample movies
    const insertedMovies = await Movie.insertMany(moviesWithCreator);
    console.log(`✅ Successfully seeded ${insertedMovies.length} movies!`);
    
    // Show summary
    console.log('\n📋 Seeded Movies Summary:');
    insertedMovies.forEach((movie, index) => {
      console.log(`${index + 1}. ${movie.title} (${movie.language.join(', ')}) - Rating: ${movie.rating}`);
    });
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('🔄 Refresh your frontend to see all movies.');
    
  } catch (error) {
    console.error('❌ Error seeding movies:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed.');
    process.exit(0);
  }
};

// Run the seed function
seedMovies();