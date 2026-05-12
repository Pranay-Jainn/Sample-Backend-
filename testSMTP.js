/**
 * SMTP-Only Test Script
 * Tests SMTP email service by temporarily disabling Resend
 */

require('dotenv').config();

// Temporarily disable Resend to test SMTP
process.env.RESEND_API_KEY = '';

const { sendOTPEmail, sendEmail } = require('./src/shared/utils/sendEmail');

const testSMTP = async () => {
  console.log('\n🧪 Testing SMTP Email Service (Resend disabled)...\n');
  console.log('Configuration:');
  console.log('- Resend API Key:', '❌ Disabled for this test');
  console.log('- SMTP Host:', process.env.EMAIL_HOST);
  console.log('- SMTP Port:', process.env.EMAIL_PORT);
  console.log('- SMTP User:', process.env.EMAIL_USER);
  console.log('- SMTP Pass:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Not set');
  console.log('\n' + '='.repeat(50) + '\n');

  const testEmailAddress = process.env.EMAIL_USER || 'rockpranayjain2006@gmail.com';

  try {
    // Test: Send OTP Email via SMTP
    console.log('📧 Sending OTP Email via SMTP...\n');
    const result = await sendOTPEmail(
      testEmailAddress,
      '654321',
      'signup',
      'SMTP Test User'
    );

    if (result.success) {
      console.log(`\n✅ SMTP TEST PASSED`);
      console.log(`   Service used: ${result.service.toUpperCase()}`);
      console.log(`   Message ID: ${result.messageId}`);
      console.log('\n🎉 SMTP is working perfectly! Your fallback system is ready.\n');
    } else {
      console.log(`\n❌ SMTP TEST FAILED`);
      console.log(`   Error: ${result.error || result.reason}`);
      console.log('\n⚠️ SMTP is not working. Check your Gmail app password.\n');
    }

  } catch (error) {
    console.error('\n❌ Test failed with error:', error.message);
    console.error('Stack trace:', error.stack);
  }

  process.exit(0);
};

// Run the test
testSMTP();
