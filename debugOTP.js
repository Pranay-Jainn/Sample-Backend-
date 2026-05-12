/**
 * Debug OTP Issues
 * Check OTP status for a specific email
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const debugOTP = async (email) => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+otp +otpExpiry +otpType +otpLastSentAt +password');

    if (!user) {
      console.log(`❌ No user found with email: ${email}\n`);
      process.exit(0);
    }

    console.log('👤 User Information:');
    console.log('='.repeat(60));
    console.log(`Name: ${user.name}`);
    console.log(`Email: ${user.email}`);
    console.log(`Role: ${user.role}`);
    console.log(`Admin Type: ${user.adminType || 'N/A'}`);
    console.log(`Verified: ${user.isVerified ? '✅ Yes' : '❌ No'}`);
    console.log(`Created: ${user.createdAt}`);
    console.log('\n🔐 OTP Information:');
    console.log('='.repeat(60));
    console.log(`Current OTP: ${user.otp || 'None'}`);
    console.log(`OTP Type: ${user.otpType || 'None'}`);
    console.log(`OTP Expiry: ${user.otpExpiry || 'None'}`);
    
    if (user.otpExpiry) {
      const now = new Date();
      const expiry = new Date(user.otpExpiry);
      const isExpired = now > expiry;
      const timeLeft = isExpired ? 0 : Math.ceil((expiry - now) / 1000);
      
      console.log(`OTP Status: ${isExpired ? '❌ EXPIRED' : '✅ VALID'}`);
      console.log(`Time Left: ${isExpired ? '0 seconds (expired)' : `${timeLeft} seconds`}`);
    }
    
    console.log(`Last Sent: ${user.otpLastSentAt || 'Never'}`);
    
    // Test OTP validation
    if (user.otp) {
      console.log('\n🧪 OTP Validation Test:');
      console.log('='.repeat(60));
      const isValid = user.isOtpValid(user.otp);
      console.log(`Testing OTP "${user.otp}": ${isValid ? '✅ VALID' : '❌ INVALID'}`);
      
      if (!isValid) {
        console.log('\n⚠️ OTP Validation Failed Because:');
        if (!user.otp) console.log('   - No OTP set');
        if (!user.otpExpiry) console.log('   - No expiry set');
        if (new Date() > new Date(user.otpExpiry)) console.log('   - OTP expired');
      }
    }

    console.log('\n');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// Get email from command line or use default
const email = process.argv[2] || 'rockpranayjain2006@gmail.com';
console.log(`\n🔍 Debugging OTP for: ${email}\n`);
debugOTP(email);
