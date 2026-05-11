/**
 * RBAC System Test Script
 * 
 * This script tests the Role-Based Access Control system by:
 * 1. Creating test admin users with different roles
 * 2. Testing their permissions
 * 3. Verifying access control works correctly
 * 
 * Usage:
 *   node testRBAC.js
 */

require('dotenv').config();
const axios = require('axios');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const ADMIN_SECRET = process.env.ADMIN_SECRET;

// Test admin accounts
const testAdmins = [
  {
    name: 'Super Admin Test',
    email: 'test-super@example.com',
    password: 'TestPass123!',
    phone: '+1234567890',
    adminType: 'super_admin',
    shouldAccess: ['movies', 'events', 'dining', 'plays', 'sports', 'activities']
  },
  {
    name: 'Movie Admin Test',
    email: 'test-movie@example.com',
    password: 'TestPass123!',
    phone: '+1234567891',
    adminType: 'movie_admin',
    shouldAccess: ['movies'],
    shouldNotAccess: ['events', 'dining', 'plays', 'sports', 'activities']
  },
  {
    name: 'Event Admin Test',
    email: 'test-event@example.com',
    password: 'TestPass123!',
    phone: '+1234567892',
    adminType: 'event_admin',
    shouldAccess: ['events'],
    shouldNotAccess: ['movies', 'dining', 'plays', 'sports', 'activities']
  }
];

// Helper function to create admin
const createAdmin = async (admin) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/auth/signup`, {
      name: admin.name,
      email: admin.email,
      password: admin.password,
      phone: admin.phone,
      isAdmin: true,
      adminSecret: ADMIN_SECRET,
      adminType: admin.adminType
    });
    console.log(`✅ Created ${admin.adminType}: ${admin.email}`);
    return response.data;
  } catch (error) {
    if (error.response?.status === 409) {
      console.log(`⚠️  ${admin.adminType} already exists: ${admin.email}`);
      return { email: admin.email };
    }
    console.error(`❌ Failed to create ${admin.adminType}:`, error.response?.data || error.message);
    throw error;
  }
};

// Helper function to verify OTP (mock - you'll need to get OTP from email/logs)
const verifyOTP = async (email, otp) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/auth/verify-otp`, {
      email,
      otp
    });
    console.log(`✅ Verified OTP for ${email}`);
    return response.data;
  } catch (error) {
    console.error(`❌ Failed to verify OTP for ${email}:`, error.response?.data || error.message);
    throw error;
  }
};

// Helper function to login
const login = async (email, password) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/auth/login`, {
      email,
      password
    });
    console.log(`✅ Logged in: ${email}`);
    return response.data;
  } catch (error) {
    console.error(`❌ Failed to login ${email}:`, error.response?.data || error.message);
    throw error;
  }
};

// Helper function to test resource access
const testResourceAccess = async (token, resource) => {
  try {
    const response = await axios.get(`${BASE_URL}/api/admin/${resource}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return { success: true, status: response.status };
  } catch (error) {
    return { 
      success: false, 
      status: error.response?.status,
      error: error.response?.data?.error 
    };
  }
};

// Helper function to get admin permissions
const getPermissions = async (token) => {
  try {
    const response = await axios.get(`${BASE_URL}/api/admin/permissions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get permissions:', error.response?.data || error.message);
    throw error;
  }
};

// Main test function
const runTests = async () => {
  console.log('\n🧪 Starting RBAC System Tests\n');
  console.log('=' .repeat(60));

  if (!ADMIN_SECRET) {
    console.error('❌ ADMIN_SECRET not found in environment variables');
    process.exit(1);
  }

  console.log('\n📝 Step 1: Creating Test Admin Accounts\n');
  
  for (const admin of testAdmins) {
    await createAdmin(admin);
  }

  console.log('\n⚠️  IMPORTANT: You need to verify the OTP for each admin before testing.');
  console.log('   Check your email or server logs for OTP codes.\n');
  console.log('   Once verified, the admins will be ready for testing.\n');

  console.log('=' .repeat(60));
  console.log('\n📝 Step 2: Testing Permissions (requires verified accounts)\n');

  // Note: This part requires manual OTP verification first
  console.log('⚠️  To complete the tests, you need to:');
  console.log('   1. Get OTP codes from email/logs for each test admin');
  console.log('   2. Verify each admin account');
  console.log('   3. Run the permission tests\n');

  console.log('Example verification:');
  console.log(`   POST ${BASE_URL}/api/auth/verify-otp`);
  console.log('   Body: { "email": "test-super@example.com", "otp": "123456" }\n');

  console.log('=' .repeat(60));
  console.log('\n📋 Test Admin Accounts Created:\n');
  
  testAdmins.forEach((admin, index) => {
    console.log(`${index + 1}. ${admin.name}`);
    console.log(`   Email: ${admin.email}`);
    console.log(`   Password: ${admin.password}`);
    console.log(`   Type: ${admin.adminType}`);
    console.log(`   Should Access: ${admin.shouldAccess.join(', ')}`);
    if (admin.shouldNotAccess) {
      console.log(`   Should NOT Access: ${admin.shouldNotAccess.join(', ')}`);
    }
    console.log('');
  });

  console.log('=' .repeat(60));
  console.log('\n✅ Test setup complete!\n');
};

// Advanced test function (run after OTP verification)
const runPermissionTests = async () => {
  console.log('\n🧪 Running Permission Tests\n');
  console.log('=' .repeat(60));

  for (const admin of testAdmins) {
    console.log(`\n📝 Testing ${admin.adminType}: ${admin.email}\n`);

    try {
      // Login
      const loginData = await login(admin.email, admin.password);
      const token = loginData.token;

      // Get permissions
      const permissions = await getPermissions(token);
      console.log(`   Admin Type: ${permissions.adminType}`);
      console.log(`   Display Name: ${permissions.displayName}`);
      console.log(`   Accessible Resources: ${permissions.accessibleResources.join(', ')}`);

      // Test accessible resources
      console.log('\n   Testing Accessible Resources:');
      for (const resource of admin.shouldAccess) {
        const result = await testResourceAccess(token, resource);
        if (result.success) {
          console.log(`   ✅ ${resource}: Access granted (${result.status})`);
        } else {
          console.log(`   ❌ ${resource}: Access denied (${result.status}) - UNEXPECTED!`);
        }
      }

      // Test inaccessible resources
      if (admin.shouldNotAccess && admin.shouldNotAccess.length > 0) {
        console.log('\n   Testing Inaccessible Resources:');
        for (const resource of admin.shouldNotAccess) {
          const result = await testResourceAccess(token, resource);
          if (!result.success && result.status === 403) {
            console.log(`   ✅ ${resource}: Access denied (403) - EXPECTED`);
          } else if (result.success) {
            console.log(`   ❌ ${resource}: Access granted - UNEXPECTED!`);
          } else {
            console.log(`   ⚠️  ${resource}: Error (${result.status})`);
          }
        }
      }

    } catch (error) {
      console.error(`   ❌ Test failed for ${admin.email}:`, error.message);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n✅ Permission tests complete!\n');
};

// Run based on command line argument
const command = process.argv[2];

if (command === 'test-permissions') {
  runPermissionTests().catch(console.error);
} else {
  runTests().catch(console.error);
}

// Export for manual testing
module.exports = {
  createAdmin,
  verifyOTP,
  login,
  testResourceAccess,
  getPermissions,
  runPermissionTests
};
