# NexTix Backend

Backend API for the NexTix movie ticket booking application.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file with your configuration:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ADMIN_SECRET=your_admin_secret_key
   PORT=5000
   ```

3. Start the server:
   ```bash
   npm run dev
   ```

## Features

### 🔐 Role-Based Access Control (RBAC)

The backend now supports specialized admin roles with granular permissions:

- **Super Admin**: Full access to all resources
- **Movie Admin**: Manage movies only
- **Event Admin**: Manage events only
- **Dining Admin**: Manage dining venues only
- **Play Admin**: Manage plays only
- **Sport Admin**: Manage sports events only
- **Activity Admin**: Manage activities only

📖 **Documentation:**
- [Complete RBAC System Guide](./RBAC_ADMIN_SYSTEM.md)
- [Frontend Integration Guide](./FRONTEND_INTEGRATION_GUIDE.md)

### 🔧 Admin Management

**Create Admin Account:**
```bash
POST /api/auth/signup
{
  "name": "Admin Name",
  "email": "admin@example.com",
  "password": "SecurePass123!",
  "phone": "+1234567890",
  "isAdmin": true,
  "adminSecret": "your-admin-secret",
  "adminType": "movie_admin"
}
```

**Get Admin Permissions:**
```bash
GET /api/admin/permissions
Authorization: Bearer <token>
```

### 📊 Dashboard Stats

Dashboard stats are automatically filtered based on admin type:
```bash
GET /api/admin/stats
Authorization: Bearer <token>
```

## API Endpoints

### Public Routes
- `GET /` - Welcome message
- `GET /api/movies` - Get all movies
- `GET /api/events` - Get all events
- `GET /api/dining` - Get all dining venues
- `GET /api/plays` - Get all plays
- `GET /api/sports` - Get all sports events
- `GET /api/activities` - Get all activities

### Authentication
- `POST /api/auth/signup` - Create account (user or admin)
- `POST /api/auth/verify-otp` - Verify email with OTP
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/send-login-otp` - Request login OTP
- `POST /api/auth/verify-login-otp` - Login with OTP
- `POST /api/auth/resend-otp` - Resend OTP
- `POST /api/auth/send-password-reset-otp` - Request password reset
- `POST /api/auth/reset-password` - Reset password with OTP
- `GET /api/auth/me` - Get current user profile

### Admin Routes (Protected)

All admin routes require:
1. Valid JWT token
2. Admin role
3. Specific resource permissions

#### Movies (requires `movies` permission)
- `GET /api/admin/movies` - List movies
- `GET /api/admin/movies/:id` - Get movie by ID
- `POST /api/admin/movies` - Create movie
- `PUT /api/admin/movies/:id` - Update movie
- `DELETE /api/admin/movies/:id` - Delete movie

#### Events (requires `events` permission)
- `GET /api/admin/events` - List events
- `GET /api/admin/events/:id` - Get event by ID
- `POST /api/admin/events` - Create event
- `PUT /api/admin/events/:id` - Update event
- `DELETE /api/admin/events/:id` - Delete event

#### Dining (requires `dining` permission)
- `GET /api/admin/dining` - List dining venues
- `GET /api/admin/dining/:id` - Get dining venue by ID
- `POST /api/admin/dining` - Create dining venue
- `PUT /api/admin/dining/:id` - Update dining venue
- `DELETE /api/admin/dining/:id` - Delete dining venue

#### Plays (requires `plays` permission)
- `GET /api/admin/plays` - List plays
- `GET /api/admin/plays/:id` - Get play by ID
- `POST /api/admin/plays` - Create play
- `PUT /api/admin/plays/:id` - Update play
- `DELETE /api/admin/plays/:id` - Delete play

#### Sports (requires `sports` permission)
- `GET /api/admin/sports` - List sports events
- `GET /api/admin/sports/:id` - Get sport by ID
- `POST /api/admin/sports` - Create sport
- `PUT /api/admin/sports/:id` - Update sport
- `DELETE /api/admin/sports/:id` - Delete sport

#### Activities (requires `activities` permission)
- `GET /api/admin/activities` - List activities
- `GET /api/admin/activities/:id` - Get activity by ID
- `POST /api/admin/activities` - Create activity
- `PUT /api/admin/activities/:id` - Update activity
- `DELETE /api/admin/activities/:id` - Delete activity

#### Dashboard
- `GET /api/admin/stats` - Get dashboard statistics (filtered by admin type)
- `GET /api/admin/permissions` - Get current admin's permissions

## Scripts

### Migration
Migrate existing admin users to the new RBAC system:
```bash
node migrateAdmins.js
```

### Testing
Test the RBAC system:
```bash
# Create test admin accounts
node testRBAC.js

# Test permissions (after OTP verification)
node testRBAC.js test-permissions
```

## Security

- **JWT Authentication**: All protected routes require valid JWT tokens
- **Password Requirements**: Min 8 chars, uppercase, lowercase, number, special char
- **OTP Verification**: Email verification required for all accounts
- **Admin Secret**: Admin accounts require a secret key to prevent unauthorized admin creation
- **Permission Checks**: Every admin action is validated against user permissions
- **Rate Limiting**: API rate limiting to prevent abuse

## Environment Variables

```env
# Database
MONGO_URI=mongodb://localhost:27017/nextix

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Admin
ADMIN_SECRET=your-admin-secret-key

# Email (for OTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password

# OTP
OTP_EXPIRY_MINUTES=10

# Server
PORT=5000
NODE_ENV=development
```

## Project Structure

```
Backend/
├── src/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── middleware/
│   │   ├── authMiddleware.js     # Authentication & authorization
│   │   ├── permissions.js        # RBAC permission system
│   │   └── rateLimiter.js        # Rate limiting
│   ├── models/
│   │   ├── User.js               # User model (with adminType)
│   │   ├── Movie.js
│   │   ├── Event.js
│   │   ├── Dining.js
│   │   ├── Play.js
│   │   ├── Sport.js
│   │   └── Activity.js
│   ├── modules/
│   │   ├── auth/                 # Authentication module
│   │   ├── admin/                # Admin module (RBAC protected)
│   │   ├── movies/
│   │   ├── events/
│   │   ├── dining/
│   │   ├── plays/
│   │   ├── sports/
│   │   └── activities/
│   └── shared/
│       └── utils/
│           └── sendEmail.js      # Email utility
├── migrateAdmins.js              # Admin migration script
├── testRBAC.js                   # RBAC testing script
├── RBAC_ADMIN_SYSTEM.md          # Complete RBAC documentation
├── FRONTEND_INTEGRATION_GUIDE.md # Frontend integration guide
└── server.js                     # Main server file
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT
