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

const listAdmins = async () => {
  try {
    const admins = await User.find({ role: 'admin' }).select('name email adminType isVerified');
    
    console.log('\n👑 Admin Users:\n');
    
    if (admins.length === 0) {
      console.log('No admin users found.');
      return;
    }
    
    admins.forEach((admin, index) => {
      console.log(`${index + 1}. ${admin.name}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Type: ${admin.adminType || 'NOT SET'}`);
      console.log(`   Verified: ${admin.isVerified ? '✅' : '❌'}`);
      console.log('');
    });
    
    console.log('💡 To login as Super Admin, use:');
    const superAdmin = admins.find(a => a.adminType === 'super_admin');
    if (superAdmin) {
      console.log(`   Email: ${superAdmin.email}`);
      console.log(`   Password: password123 (if it's the system admin)`);
    } else {
      console.log('   No super admin found! Run: node migrateAdmins.js');
    }
    console.log('');
    
  } catch (error) {
    console.error('❌ Error listing admins:', error);
    throw error;
  }
};

const main = async () => {
  await connectDB();
  
  try {
    await listAdmins();
  } catch (error) {
    console.error('❌ Failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

main();
