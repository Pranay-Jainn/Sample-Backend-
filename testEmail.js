/**
 * Email System Test Script
 * Tests both Resend and SMTP email services
 */

require('dotenv').config();
const { sendOTPEmail, sendEmail } = require('./src/shared/utils/sendEmail');

const testEmail = async () => {
  console.log('\n🧪 Testing Email System...\n');
  console.log('Configuration:');
  console.log('- Resend API Key:', process.env.RESEND_API_KEY ? '✅ Set' : '❌ Not set');
  console.log('- SMTP Host:', process.env.EMAIL_HOST || '❌ Not set');
  console.log('- SMTP User:', process.env.EMAIL_USER || '❌ Not set');
  console.log('- SMTP Pass:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Not set');
  console.log('- Email From:', process.env.EMAIL_FROM || '❌ Not set');
  console.log('\n' + '='.repeat(50) + '\n');

  // Test email address (use your email)
  const testEmailAddress = process.env.EMAIL_USER || 'rockpranayjain2006@gmail.com';

  try {
    // Test 1: Send OTP Email
    console.log('📧 Test 1: Sending OTP Email...\n');
    const result1 = await sendOTPEmail(
      testEmailAddress,
      '123456',
      'signup',
      'Test User'
    );

    if (result1.success) {
      console.log(`\n✅ Test 1 PASSED - Email sent via ${result1.service.toUpperCase()}`);
      console.log(`   Message ID: ${result1.messageId}`);
    } else {
      console.log(`\n❌ Test 1 FAILED - ${result1.error || result1.reason}`);
    }

    console.log('\n' + '='.repeat(50) + '\n');

    // Test 2: Send Generic Email
    console.log('📧 Test 2: Sending Generic Email...\n');
    const result2 = await sendEmail({
      to: testEmailAddress,
      subject: '🧪 NexTix Email System Test',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px;">
            <h1 style="color: #e85d2f;">✅ Email System Working!</h1>
            <p>This is a test email from your NexTix backend.</p>
            <p><strong>Both email services are configured correctly:</strong></p>
            <ul>
              <li>✅ Resend API</li>
              <li>✅ SMTP (Gmail)</li>
            </ul>
            <p>Your email system is ready for production! 🚀</p>
          </div>
        </div>
      `
    });

    if (result2.success) {
      console.log(`\n✅ Test 2 PASSED - Email sent via ${result2.service.toUpperCase()}`);
      console.log(`   Message ID: ${result2.messageId}`);
    } else {
      console.log(`\n❌ Test 2 FAILED - ${result2.error || result2.reason}`);
    }

    console.log('\n' + '='.repeat(50) + '\n');

    // Summary
    console.log('📊 Test Summary:');
    console.log(`   Test 1 (OTP Email): ${result1.success ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`   Test 2 (Generic Email): ${result2.success ? '✅ PASSED' : '❌ FAILED'}`);
    
    if (result1.success && result2.success) {
      console.log('\n🎉 All tests passed! Email system is working perfectly.\n');
    } else {
      console.log('\n⚠️ Some tests failed. Check the logs above for details.\n');
    }

  } catch (error) {
    console.error('\n❌ Test failed with error:', error.message);
    console.error('Stack trace:', error.stack);
  }

  process.exit(0);
};

// Run the test
testEmail();
