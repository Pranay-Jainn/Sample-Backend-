/**
 * Migration Script: Add adminType to Existing Admin Users
 * 
 * This script updates existing admin users in the database to include
 * the new adminType field required by the RBAC system.
 * 
 * Usage:
 *   node migrateAdmins.js
 * 
 * Options:
 *   - Set all existing admins to super_admin (default)
 *   - Or manually specify admin types
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected for migration');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const migrateAdmins = async () => {
  try {
    console.log('\n🔄 Starting admin migration...\n');

    // Find all admin users without adminType
    const adminsWithoutType = await User.find({
      role: 'admin',
      $or: [
        { adminType: { $exists: false } },
        { adminType: null }
      ]
    });

    if (adminsWithoutType.length === 0) {
      console.log('✅ No admins need migration. All admins already have adminType set.');
      return;
    }

    console.log(`📊 Found ${adminsWithoutType.length} admin(s) without adminType:\n`);

    adminsWithoutType.forEach((admin, index) => {
      console.log(`${index + 1}. ${admin.name} (${admin.email})`);
    });

    console.log('\n🔧 Setting all existing admins to "super_admin"...\n');

    // Update all admins to super_admin
    const result = await User.updateMany(
      {
        role: 'admin',
        $or: [
          { adminType: { $exists: false } },
          { adminType: null }
        ]
      },
      {
        $set: { adminType: 'super_admin' }
      }
    );

    console.log(`✅ Migration completed successfully!`);
    console.log(`   - Updated ${result.modifiedCount} admin user(s)`);
    console.log(`   - All existing admins now have "super_admin" access\n`);

    // Verify the migration
    const verifyAdmins = await User.find({ role: 'admin' });
    console.log('📋 Current admin users:');
    verifyAdmins.forEach((admin, index) => {
      console.log(`   ${index + 1}. ${admin.name} (${admin.email}) - ${admin.adminType}`);
    });

  } catch (error) {
    console.error('❌ Migration error:', error);
    throw error;
  }
};

const customMigration = async () => {
  /**
   * Use this function if you want to set specific admin types
   * for specific users instead of making everyone super_admin
   */
  
  try {
    console.log('\n🔄 Starting custom admin migration...\n');

    // Example: Set specific admin types for specific users
    const updates = [
      // { email: 'john@example.com', adminType: 'movie_admin' },
      // { email: 'jane@example.com', adminType: 'event_admin' },
      // { email: 'admin@example.com', adminType: 'super_admin' },
    ];

    if (updates.length === 0) {
      console.log('⚠️  No custom updates defined. Edit the customMigration function to add specific admin types.');
      return;
    }

    for (const update of updates) {
      const user = await User.findOneAndUpdate(
        { email: update.email, role: 'admin' },
        { $set: { adminType: update.adminType } },
        { new: true }
      );

      if (user) {
        console.log(`✅ Updated ${user.name} (${user.email}) to ${update.adminType}`);
      } else {
        console.log(`⚠️  Admin not found: ${update.email}`);
      }
    }

    console.log('\n✅ Custom migration completed!\n');

  } catch (error) {
    console.error('❌ Custom migration error:', error);
    throw error;
  }
};

const showAdminStats = async () => {
  try {
    console.log('\n📊 Admin Statistics:\n');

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

    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const adminsWithoutType = await User.countDocuments({
      role: 'admin',
      $or: [
        { adminType: { $exists: false } },
        { adminType: null }
      ]
    });

    console.log(`\n   Total Admins: ${totalAdmins}`);
    console.log(`   Admins without type: ${adminsWithoutType}\n`);

  } catch (error) {
    console.error('❌ Error fetching stats:', error);
    throw error;
  }
};

const main = async () => {
  await connectDB();

  try {
    // Show current stats
    await showAdminStats();

    // Run migration
    // Choose one of the following:
    
    // Option 1: Set all existing admins to super_admin (recommended)
    await migrateAdmins();
    
    // Option 2: Set specific admin types for specific users
    // await customMigration();

    // Show updated stats
    await showAdminStats();

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run the migration
main();
