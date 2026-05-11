# Role-Based Access Control (RBAC) Admin System

## Overview

This document describes the implementation of a **Role-Based Access Control (RBAC)** system for the NexTix admin dashboard. Instead of a single admin with access to everything, we now have specialized admin roles with specific permissions.

## Admin Types

### 1. **Super Admin** (`super_admin`)
- **Full Access**: Can manage all resources
- **Permissions**:
  - Movies: Read, Create, Update, Delete
  - Events: Read, Create, Update, Delete
  - Dining: Read, Create, Update, Delete
  - Plays: Read, Create, Update, Delete
  - Sports: Read, Create, Update, Delete
  - Activities: Read, Create, Update, Delete
  - User Stats: Can view all user statistics
- **Use Case**: Platform owner, CTO, or senior management

### 2. **Movie Admin** (`movie_admin`)
- **Limited Access**: Only movies
- **Permissions**:
  - Movies: Read, Create, Update, Delete
  - Stats: Can only see movie-related statistics
- **Use Case**: Cinema manager, movie content curator

### 3. **Event Admin** (`event_admin`)
- **Limited Access**: Only events
- **Permissions**:
  - Events: Read, Create, Update, Delete
  - Stats: Can only see event-related statistics
- **Use Case**: Event coordinator, concert manager

### 4. **Dining Admin** (`dining_admin`)
- **Limited Access**: Only dining venues
- **Permissions**:
  - Dining: Read, Create, Update, Delete
  - Stats: Can only see dining-related statistics
- **Use Case**: Restaurant partnership manager

### 5. **Play Admin** (`play_admin`)
- **Limited Access**: Only plays/theater
- **Permissions**:
  - Plays: Read, Create, Update, Delete
  - Stats: Can only see play-related statistics
- **Use Case**: Theater manager, play curator

### 6. **Sport Admin** (`sport_admin`)
- **Limited Access**: Only sports events
- **Permissions**:
  - Sports: Read, Create, Update, Delete
  - Stats: Can only see sports-related statistics
- **Use Case**: Sports venue manager, sports event coordinator

### 7. **Activity Admin** (`activity_admin`)
- **Limited Access**: Only activities
- **Permissions**:
  - Activities: Read, Create, Update, Delete
  - Stats: Can only see activity-related statistics
- **Use Case**: Activity coordinator, experience manager

## How It Works

### 1. **Admin Signup**

When creating an admin account, you must provide:
- `name`: Admin's full name
- `email`: Admin's email address
- `password`: Strong password (min 8 chars, uppercase, lowercase, number, special char)
- `phone`: Phone number (required for admins)
- `isAdmin`: Set to `true`
- `adminSecret`: Secret key from environment variable `ADMIN_SECRET`
- `adminType`: One of the admin types listed above

**Example Request:**
```json
POST /api/auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phone": "+1234567890",
  "isAdmin": true,
  "adminSecret": "your-secret-key",
  "adminType": "movie_admin"
}
```

### 2. **Permission Checking**

Every admin route is protected by:
1. **Authentication** (`protect` middleware): Verifies JWT token
2. **Admin Role** (`adminOnly` middleware): Ensures user is an admin
3. **Permission Check** (`checkPermission` middleware): Verifies admin has access to the resource

**Example:**
```javascript
// Only movie_admin and super_admin can access
router.get('/movies', checkPermission('movies', 'read'), controller.getMovies);
```

### 3. **Dashboard Stats**

The dashboard stats endpoint (`GET /api/admin/stats`) automatically filters data based on admin type:
- **Super Admin**: Sees all statistics
- **Specialized Admins**: Only see stats for their domain

**Example Response for Movie Admin:**
```json
{
  "stats": {
    "adminType": "movie_admin",
    "displayName": "Movie Administrator",
    "accessibleResources": ["movies"],
    "totalMovies": 150,
    "activeMovies": 120,
    "totalContent": 150,
    "totalActive": 120,
    "peakHours": [...],
    "weeklyTrend": [...],
    "categoryBreakdown": [...]
  }
}
```

### 4. **Get Admin Permissions**

Admins can check their permissions:

```
GET /api/admin/permissions
Authorization: Bearer <token>
```

**Response:**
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

## API Routes & Permissions

### Movies
- `GET /api/admin/movies` - Requires: `movies:read`
- `GET /api/admin/movies/:id` - Requires: `movies:read`
- `POST /api/admin/movies` - Requires: `movies:create`
- `PUT /api/admin/movies/:id` - Requires: `movies:update`
- `DELETE /api/admin/movies/:id` - Requires: `movies:delete`

### Events
- `GET /api/admin/events` - Requires: `events:read`
- `GET /api/admin/events/:id` - Requires: `events:read`
- `POST /api/admin/events` - Requires: `events:create`
- `PUT /api/admin/events/:id` - Requires: `events:update`
- `DELETE /api/admin/events/:id` - Requires: `events:delete`

### Dining
- `GET /api/admin/dining` - Requires: `dining:read`
- `GET /api/admin/dining/:id` - Requires: `dining:read`
- `POST /api/admin/dining` - Requires: `dining:create`
- `PUT /api/admin/dining/:id` - Requires: `dining:update`
- `DELETE /api/admin/dining/:id` - Requires: `dining:delete`

### Plays
- `GET /api/admin/plays` - Requires: `plays:read`
- `GET /api/admin/plays/:id` - Requires: `plays:read`
- `POST /api/admin/plays` - Requires: `plays:create`
- `PUT /api/admin/plays/:id` - Requires: `plays:update`
- `DELETE /api/admin/plays/:id` - Requires: `plays:delete`

### Sports
- `GET /api/admin/sports` - Requires: `sports:read`
- `GET /api/admin/sports/:id` - Requires: `sports:read`
- `POST /api/admin/sports` - Requires: `sports:create`
- `PUT /api/admin/sports/:id` - Requires: `sports:update`
- `DELETE /api/admin/sports/:id` - Requires: `sports:delete`

### Activities
- `GET /api/admin/activities` - Requires: `activities:read`
- `GET /api/admin/activities/:id` - Requires: `activities:read`
- `POST /api/admin/activities` - Requires: `activities:create`
- `PUT /api/admin/activities/:id` - Requires: `activities:update`
- `DELETE /api/admin/activities/:id` - Requires: `activities:delete`

### Dashboard
- `GET /api/admin/stats` - All admins (filtered by permissions)
- `GET /api/admin/permissions` - All admins

## Error Responses

### 401 Unauthorized
```json
{
  "error": "Not authorized. No token provided."
}
```

### 403 Forbidden (No Permission)
```json
{
  "error": "Access denied. You do not have permission to perform this action.",
  "requiredPermission": "movies:create",
  "yourRole": "event_admin"
}
```

### 403 Forbidden (Admin Not Verified)
```json
{
  "error": "Admin account not verified."
}
```

## Database Schema Changes

### User Model Updates

```javascript
{
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  adminType: {
    type: String,
    enum: [
      'super_admin',
      'movie_admin',
      'event_admin',
      'dining_admin',
      'play_admin',
      'sport_admin',
      'activity_admin'
    ],
    required: function() {
      return this.role === 'admin';
    },
  },
  isAdminVerified: {
    type: Boolean,
    default: false,
  }
}
```

## Frontend Integration

### 1. **Admin Signup Form**

Add a dropdown for admin type selection:

```jsx
<select name="adminType" required>
  <option value="">Select Admin Type</option>
  <option value="super_admin">Super Administrator</option>
  <option value="movie_admin">Movie Administrator</option>
  <option value="event_admin">Event Administrator</option>
  <option value="dining_admin">Dining Administrator</option>
  <option value="play_admin">Play Administrator</option>
  <option value="sport_admin">Sport Administrator</option>
  <option value="activity_admin">Activity Administrator</option>
</select>
```

### 2. **Dashboard Navigation**

Show/hide navigation items based on `accessibleResources`:

```jsx
const { accessibleResources } = await fetch('/api/admin/permissions');

{accessibleResources.includes('movies') && (
  <NavLink to="/admin/movies">Movies</NavLink>
)}

{accessibleResources.includes('events') && (
  <NavLink to="/admin/events">Events</NavLink>
)}
```

### 3. **Permission-Based UI**

```jsx
const { permissions } = await fetch('/api/admin/permissions');

// Check if user can create movies
const canCreateMovies = permissions.movies?.includes('create');

{canCreateMovies && (
  <button onClick={createMovie}>Add New Movie</button>
)}
```

## Security Best Practices

1. **Secret Key**: Store `ADMIN_SECRET` in environment variables, never in code
2. **Token Expiry**: JWT tokens expire after 7 days (configurable)
3. **Phone Verification**: All admins must provide a phone number
4. **Email Verification**: All admins must verify their email via OTP
5. **Admin Verification**: `isAdminVerified` flag for additional security layer

## Testing

### Create Super Admin
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Super Admin",
    "email": "super@example.com",
    "password": "SuperPass123!",
    "phone": "+1234567890",
    "isAdmin": true,
    "adminSecret": "your-secret-key",
    "adminType": "super_admin"
  }'
```

### Create Movie Admin
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Movie Admin",
    "email": "movies@example.com",
    "password": "MoviePass123!",
    "phone": "+1234567891",
    "isAdmin": true,
    "adminSecret": "your-secret-key",
    "adminType": "movie_admin"
  }'
```

### Test Permissions
```bash
# Login as movie admin
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "movies@example.com",
    "password": "MoviePass123!"
  }'

# Try to access movies (should work)
curl -X GET http://localhost:5000/api/admin/movies \
  -H "Authorization: Bearer <token>"

# Try to access events (should fail with 403)
curl -X GET http://localhost:5000/api/admin/events \
  -H "Authorization: Bearer <token>"
```

## Migration Guide

If you have existing admins in your database:

1. **Add adminType field** to existing admin users:
```javascript
db.users.updateMany(
  { role: 'admin' },
  { $set: { adminType: 'super_admin' } }
);
```

2. **Update frontend** to handle new admin types
3. **Test all admin flows** with different admin types

## Future Enhancements

1. **Custom Permissions**: Allow creating custom permission sets
2. **Permission Groups**: Group multiple resources together
3. **Audit Logs**: Track all admin actions
4. **Multi-tenancy**: Support for multiple organizations
5. **Dynamic Permissions**: Change permissions without code changes
6. **Role Hierarchy**: Implement role inheritance
7. **Time-based Access**: Temporary admin access

## Support

For questions or issues, contact the development team or refer to the main README.md file.
