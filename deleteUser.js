// Quick script to delete a user by email for testing
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const deleteUserByEmail = async (email) => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const result = await User.deleteOne({ email: email.toLowerCase() });
    
    if (result.deletedCount > 0) {
      console.log(`✅ Deleted user: ${email}`);
    } else {
      console.log(`❌ No user found with email: ${email}`);
    }

    await mongoose.connection.close();
    console.log('✅ Connection closed');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// Get email from command line argument
const email = process.argv[2];

if (!email) {
  console.log('Usage: node deleteUser.js <email>');
  console.log('Example: node deleteUser.js admin@nextix.com');
  process.exit(1);
}

deleteUserByEmail(email);
