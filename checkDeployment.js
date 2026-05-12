/**
 * Deployment Health Check Script
 * Checks if the backend is deployed and working correctly
 */

const https = require('https');

const BACKEND_URL = 'https://nextix-backend-ovp5.onrender.com';

const makeRequest = (path, method = 'GET', data = null) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BACKEND_URL);
    const options = {
      hostname: url.hostname,
      path: url.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve({ status: res.statusCode, headers: res.headers, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, data: body });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
};

const checkDeployment = async () => {
  console.log('\n🔍 Checking NexTix Backend Deployment...\n');
  console.log(`Backend URL: ${BACKEND_URL}\n`);
  console.log('='.repeat(60) + '\n');

  try {
    // Test 1: Root endpoint
    console.log('📡 Test 1: Checking root endpoint...');
    const rootResponse = await makeRequest('/');
    
    if (rootResponse.status === 200) {
      console.log('✅ Root endpoint working');
      console.log(`   Version: ${rootResponse.data.version || 'N/A'}`);
      console.log(`   Message: ${rootResponse.data.message || 'N/A'}`);
    } else {
      console.log(`❌ Root endpoint failed with status ${rootResponse.status}`);
    }

    console.log('\n' + '-'.repeat(60) + '\n');

    // Test 2: Send Login OTP (will test rate limiter)
    console.log('📡 Test 2: Testing send-login-otp endpoint...');
    const otpResponse = await makeRequest('/api/auth/send-login-otp', 'POST', {
      email: 'test@example.com'
    });

    console.log(`   Status: ${otpResponse.status}`);
    console.log(`   Response: ${JSON.stringify(otpResponse.data, null, 2)}`);
    
    // Check rate limit headers
    if (otpResponse.headers['ratelimit-limit']) {
      console.log('\n   Rate Limit Info:');
      console.log(`   - Limit: ${otpResponse.headers['ratelimit-limit']}`);
      console.log(`   - Remaining: ${otpResponse.headers['ratelimit-remaining']}`);
      console.log(`   - Reset: ${otpResponse.headers['ratelimit-reset']}`);
    }

    if (otpResponse.status === 200) {
      console.log('\n✅ OTP endpoint working (rate limit fixed!)');
    } else if (otpResponse.status === 403 || otpResponse.status === 429) {
      console.log('\n❌ Rate limit still blocking requests');
      console.log('   Wait 15 minutes or clear Render cache');
    } else if (otpResponse.status === 404) {
      console.log('\n⚠️ User not found (expected for test email)');
      console.log('   But endpoint is working!');
    } else {
      console.log(`\n⚠️ Unexpected status: ${otpResponse.status}`);
    }

    console.log('\n' + '='.repeat(60) + '\n');

    // Summary
    console.log('📊 Deployment Summary:\n');
    console.log(`   Backend Status: ${rootResponse.status === 200 ? '✅ Online' : '❌ Offline'}`);
    console.log(`   API Endpoints: ${otpResponse.status !== 403 && otpResponse.status !== 429 ? '✅ Working' : '❌ Rate Limited'}`);
    console.log(`   Rate Limit: ${otpResponse.headers['ratelimit-limit'] || 'Not set'} requests per window`);
    
    if (rootResponse.status === 200 && otpResponse.status !== 403 && otpResponse.status !== 429) {
      console.log('\n🎉 Deployment is healthy! Backend is ready to use.\n');
    } else if (otpResponse.status === 403 || otpResponse.status === 429) {
      console.log('\n⚠️ Deployment is online but rate limit is still blocking.');
      console.log('   Solutions:');
      console.log('   1. Wait 15 minutes for rate limit cache to clear');
      console.log('   2. Clear build cache in Render and redeploy');
      console.log('   3. Check if latest commit is deployed\n');
    } else {
      console.log('\n⚠️ Deployment may have issues. Check Render logs.\n');
    }

  } catch (error) {
    console.error('\n❌ Deployment check failed:', error.message);
    console.error('\nPossible reasons:');
    console.error('   - Backend is not deployed yet');
    console.error('   - Render service is down');
    console.error('   - Network connectivity issues\n');
  }
};

// Run the check
checkDeployment();
