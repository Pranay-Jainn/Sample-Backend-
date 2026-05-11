# Quick Start Guide: RBAC Admin System

## 🚀 Get Started in 5 Minutes

### Step 1: Update Environment Variables

Add to your `.env` file:
```env
ADMIN_SECRET=your-super-secret-admin-key-change-this
```

⚠️ **Important**: Keep this secret safe! Anyone with this key can create admin accounts.

### Step 2: Migrate Existing Admins (If Any)

If you have existing admin users, run the migration:

```bash
node migrateAdmins.js
```

This will set all existing admins to `super_admin` by default.

### Step 3: Create Your First Specialized Admin

#### Option A: Using cURL

```bash
# Create a Movie Admin
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Movie Manager",
    "email": "movies@example.com",
    "password": "SecurePass123!",
    "phone": "+1234567890",
    "isAdmin": true,
    "adminSecret": "your-super-secret-admin-key-change-this",
    "adminType": "movie_admin"
  }'
```

#### Option B: Using Postman

1. Create a new POST request to `http://localhost:5000/api/auth/signup`
2. Set Headers: `Content-Type: application/json`
3. Set Body (raw JSON):
```json
{
  "name": "Movie Manager",
  "email": "movies@example.com",
  "password": "SecurePass123!",
  "phone": "+1234567890",
  "isAdmin": true,
  "adminSecret": "your-super-secret-admin-key-change-this",
  "adminType": "movie_admin"
}
```

### Step 4: Verify Email

Check your email (or server logs) for the OTP code, then verify:

```bash
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "movies@example.com",
    "otp": "123456"
  }'
```

You'll receive a JWT token in the response.

### Step 5: Test Permissions

#### Get Your Permissions
```bash
curl -X GET http://localhost:5000/api/admin/permissions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
```json
{
  "adminType": "movie_admin",
  "displayName": "Movie Administrator",
  "permissions": {
    "movies": ["read", "create", "update", "delete"],
    "stats": ["read"]
  },
  "accessibleResources": ["movies"]
}
```

#### Test Allowed Access (Movies)
```bash
curl -X GET http://localhost:5000/api/admin/movies \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

✅ **Should succeed** with 200 status

#### Test Denied Access (Events)
```bash
curl -X GET http://localhost:5000/api/admin/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

❌ **Should fail** with 403 status:
```json
{
  "error": "Access denied. You do not have permission to perform this action.",
  "requiredPermission": "events:read",
  "yourRole": "movie_admin"
}
```

## 🎯 Admin Types Quick Reference

| Admin Type | Can Manage | Use Case |
|------------|-----------|----------|
| `super_admin` | Everything | Platform owner, CTO |
| `movie_admin` | Movies only | Cinema manager |
| `event_admin` | Events only | Event coordinator |
| `dining_admin` | Dining only | Restaurant manager |
| `play_admin` | Plays only | Theater manager |
| `sport_admin` | Sports only | Sports coordinator |
| `activity_admin` | Activities only | Activity manager |

## 🧪 Run Automated Tests

```bash
# Create test admin accounts
node testRBAC.js

# After verifying OTPs, test permissions
node testRBAC.js test-permissions
```

## 📱 Frontend Integration Checklist

- [ ] Add admin type selector to signup form
- [ ] Store `adminType` in user state after login
- [ ] Fetch permissions from `/api/admin/permissions`
- [ ] Show/hide navigation based on `accessibleResources`
- [ ] Show/hide buttons based on specific permissions
- [ ] Protect routes with permission checks
- [ ] Handle 403 errors gracefully
- [ ] Display filtered dashboard stats

## 🔧 Common Commands

### Create Different Admin Types

```bash
# Super Admin (full access)
adminType="super_admin"

# Movie Admin
adminType="movie_admin"

# Event Admin
adminType="event_admin"

# Dining Admin
adminType="dining_admin"

# Play Admin
adminType="play_admin"

# Sport Admin
adminType="sport_admin"

# Activity Admin
adminType="activity_admin"
```

### Check Admin Stats
```bash
curl -X GET http://localhost:5000/api/admin/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🐛 Troubleshooting

### "Invalid admin secret key"
- Check your `.env` file has `ADMIN_SECRET` set
- Ensure the value matches what you're sending in the request

### "Valid admin type is required"
- Make sure `adminType` is one of the valid types
- Check for typos (e.g., `movie_admin` not `movieAdmin`)

### "Access denied" after login
- Verify your email with OTP first
- Check that `isAdminVerified` is true in the database

### 403 on valid resources
- Verify you're using the correct JWT token
- Check permissions with `/api/admin/permissions`
- Ensure the admin type has access to that resource

## 📚 Next Steps

1. Read the [Complete RBAC Documentation](./RBAC_ADMIN_SYSTEM.md)
2. Check the [Frontend Integration Guide](./FRONTEND_INTEGRATION_GUIDE.md)
3. Review the [Main README](./README.md) for all API endpoints

## 💡 Pro Tips

1. **Use Super Admin for Development**: Create a super admin account for testing all features
2. **Test Each Admin Type**: Create one of each type to verify permissions work correctly
3. **Secure Your Secret**: Never commit `ADMIN_SECRET` to version control
4. **Monitor Logs**: Check server logs for permission denials and errors
5. **Update Frontend**: Make sure frontend checks permissions before showing UI elements

## 🎉 You're Ready!

Your RBAC system is now set up and ready to use. Each admin will only see and manage their assigned resources.

**Questions?** Check the full documentation or contact the development team.
