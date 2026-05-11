/**
 * Check Users Script
 * 
 * This script checks for users that might be causing validation issues
 */

require('dotenv').config();
const mongoose = require('mongoose');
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

const checkUsers = async () => {
  try {
    console.log('\n🔍 Checking Users...\n');

    // Count all users
    const totalUsers = await User.countDocuments();
    console.log(`📊 Total Users: ${totalUsers}`);

    // Count admins
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    console.log(`👑 Total Admins: ${totalAdmins}`);

    // Count admins without adminType
    const adminsWithoutType = await User.countDocuments({
      role: 'admin',
      $or: [
        { adminType: { $exists: false } },
        { adminType: null }
      ]
    });
    console.log(`⚠️  Admins without adminType: ${adminsWithoutType}`);

    if (adminsWithoutType > 0) {
      console.log('\n📋 Admins without adminType:');
      const admins = await User.find({
        role: 'admin',
        $or: [
          { adminType: { $exists: false } },
          { adminType: null }
        ]
      }).select('name email role adminType');

      admins.forEach((admin, index) => {
        console.log(`   ${index + 1}. ${admin.name} (${admin.email})`);
      });

      console.log('\n💡 Recommendation: Run "node migrateAdmins.js" to fix this');
    }

    // Count regular users
    const regularUsers = await User.countDocuments({ role: 'user' });
    console.log(`\n👤 Regular Users: ${regularUsers}`);

    // Count verified users
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    console.log(`✅ Verified Users: ${verifiedUsers}`);

    // Count unverified users
    const unverifiedUsers = await User.countDocuments({ isVerified: false });
    console.log(`⏳ Unverified Users: ${unverifiedUsers}`);

    // Admin types breakdown
    console.log('\n📊 Admin Types Breakdown:');
    const adminTypes = [
      'super_admin',
      'movie_admin',
      'event_admin',
      'dining_admin',
      'play_admin',
      'sport_admin',
      'activity_admin'
    ];

    for (const type of adminTypes) {
      const count = await User.countDocuments({ role: 'admin', adminType: type });
      if (count > 0) {
        console.log(`   ${type}: ${count}`);
      }
    }

    console.log('\n✅ Check complete!\n');

  } catch (error) {
    console.error('❌ Error checking users:', error);
    throw error;
  }
};

const main = async () => {
  await connectDB();

  try {
    await checkUsers();
  } catch (error) {
    console.error('❌ Check failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run the check
main();
