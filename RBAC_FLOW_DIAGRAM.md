# RBAC System Flow Diagram

## 🔐 Admin Signup Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        Admin Signup                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  POST /signup    │
                    │  - name          │
                    │  - email         │
                    │  - password      │
                    │  - phone         │
                    │  - isAdmin: true │
                    │  - adminSecret   │
                    │  - adminType     │◄─── NEW FIELD
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Validate Secret  │
                    │ Validate Type    │
                    └──────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
                 ✅ Valid            ❌ Invalid
                    │                   │
                    ▼                   ▼
          ┌──────────────────┐   ┌──────────────┐
          │ Create User with │   │ Return 403   │
          │ adminType field  │   │ Error        │
          └──────────────────┘   └──────────────┘
                    │
                    ▼
          ┌──────────────────┐
          │  Send OTP Email  │
          └──────────────────┘
                    │
                    ▼
          ┌──────────────────┐
          │ Verify OTP       │
          └──────────────────┘
                    │
                    ▼
          ┌──────────────────┐
          │ Return JWT Token │
          │ with adminType   │
          └──────────────────┘
```

## 🔑 Admin Login Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         Admin Login                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  POST /login     │
                    │  - email         │
                    │  - password      │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Validate Creds   │
                    │ Check isVerified │
                    └──────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
                 ✅ Valid            ❌ Invalid
                    │                   │
                    ▼                   ▼
          ┌──────────────────┐   ┌──────────────┐
          │ Generate JWT     │   │ Return 401   │
          │ Include:         │   │ Error        │
          │ - userId         │   └──────────────┘
          │ - role: admin    │
          │ - adminType      │◄─── INCLUDED
          └──────────────────┘
                    │
                    ▼
          ┌──────────────────┐
          │ Return Token +   │
          │ User Object with │
          │ adminType        │
          └──────────────────┘
```

## 🛡️ Permission Check Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    API Request with JWT                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ protect()        │
                    │ Middleware       │
                    │ - Verify JWT     │
                    │ - Load User      │
                    └──────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
                 ✅ Valid            ❌ Invalid
                    │                   │
                    ▼                   ▼
          ┌──────────────────┐   ┌──────────────┐
          │ adminOnly()      │   │ Return 401   │
          │ Middleware       │   │ Unauthorized │
          │ - Check role     │   └──────────────┘
          │ - Check verified │
          └──────────────────┘
                    │
                    ▼
          ┌──────────────────┐
          │ checkPermission()│◄─── NEW MIDDLEWARE
          │ Middleware       │
          │ - Get adminType  │
          │ - Check resource │
          │ - Check action   │
          └──────────────────┘
                    │
          ┌─────────┴─────────┐
          │                   │
       ✅ Has Permission   ❌ No Permission
          │                   │
          ▼                   ▼
┌──────────────────┐   ┌──────────────┐
│ Execute Route    │   │ Return 403   │
│ Handler          │   │ Forbidden    │
└──────────────────┘   │ + Details    │
                       └──────────────┘
```

## 📊 Dashboard Stats Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   GET /api/admin/stats                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Get Admin Type   │
                    │ from req.user    │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Get Accessible   │
                    │ Resources        │
                    └──────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
          ▼                   ▼                   ▼
    Super Admin         Movie Admin         Event Admin
    (All Resources)     (Movies Only)       (Events Only)
          │                   │                   │
          ▼                   ▼                   ▼
┌──────────────────┐  ┌──────────────┐  ┌──────────────┐
│ Query:           │  │ Query:       │  │ Query:       │
│ - Movies         │  │ - Movies     │  │ - Events     │
│ - Events         │  │              │  │              │
│ - Dining         │  │              │  │              │
│ - Plays          │  │              │  │              │
│ - Sports         │  │              │  │              │
│ - Activities     │  │              │  │              │
│ - Users          │  │              │  │              │
└──────────────────┘  └──────────────┘  └──────────────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Return Filtered  │
                    │ Stats + Charts   │
                    └──────────────────┘
```

## 🎯 Permission Matrix Visualization

```
┌─────────────────────────────────────────────────────────────────┐
│                      Permission Matrix                           │
└─────────────────────────────────────────────────────────────────┘

                Movies  Events  Dining  Plays  Sports  Activities
                ──────  ──────  ──────  ─────  ──────  ──────────
super_admin     ✅ CRUD  ✅ CRUD  ✅ CRUD  ✅ CRUD ✅ CRUD  ✅ CRUD
movie_admin     ✅ CRUD  ❌      ❌      ❌     ❌      ❌
event_admin     ❌      ✅ CRUD  ❌      ❌     ❌      ❌
dining_admin    ❌      ❌      ✅ CRUD  ❌     ❌      ❌
play_admin      ❌      ❌      ❌      ✅ CRUD ❌      ❌
sport_admin     ❌      ❌      ❌      ❌     ✅ CRUD  ❌
activity_admin  ❌      ❌      ❌      ❌     ❌      ✅ CRUD

Legend:
✅ CRUD = Create, Read, Update, Delete
❌ = No Access (403 Forbidden)
```

## 🔄 Frontend Integration Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend Application                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ User Logs In     │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Store JWT Token  │
                    │ Store User Info  │
                    │ (with adminType) │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Fetch Permissions│
                    │ GET /permissions │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Store Permissions│
                    │ in State/Context │
                    └──────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
          ▼                   ▼                   ▼
    ┌──────────┐      ┌──────────┐      ┌──────────┐
    │ Render   │      │ Show/Hide│      │ Protect  │
    │ Dashboard│      │ Nav Items│      │ Routes   │
    │ (Filtered│      │ Based on │      │ Based on │
    │  Stats)  │      │ Resources│      │ Perms    │
    └──────────┘      └──────────┘      └──────────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ User Sees Only   │
                    │ Authorized UI    │
                    └──────────────────┘
```

## 🚦 Error Handling Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    API Request                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Authentication   │
                    │ Check            │
                    └──────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
       No Token          Invalid Token        Valid Token
          │                   │                   │
          ▼                   ▼                   ▼
    ┌──────────┐      ┌──────────┐      ┌──────────┐
    │ 401      │      │ 401      │      │ Check    │
    │ No Token │      │ Invalid  │      │ Admin    │
    └──────────┘      └──────────┘      │ Role     │
                                        └──────────┘
                                              │
                              ┌───────────────┼───────────────┐
                              │               │               │
                          Not Admin      Not Verified     Verified
                              │               │               │
                              ▼               ▼               ▼
                        ┌──────────┐    ┌──────────┐    ┌──────────┐
                        │ 403      │    │ 403      │    │ Check    │
                        │ Not Admin│    │ Not      │    │ Resource │
                        └──────────┘    │ Verified │    │ Perms    │
                                        └──────────┘    └──────────┘
                                                              │
                                              ┌───────────────┼───────────────┐
                                              │                               │
                                        Has Permission                  No Permission
                                              │                               │
                                              ▼                               ▼
                                        ┌──────────┐                    ┌──────────┐
                                        │ 200 OK   │                    │ 403      │
                                        │ Success  │                    │ Forbidden│
                                        └──────────┘                    │ + Details│
                                                                        └──────────┘
```

## 📱 Complete User Journey

```
┌─────────────────────────────────────────────────────────────────┐
│                    Movie Admin Journey                           │
└─────────────────────────────────────────────────────────────────┘

1. Signup
   ├─ Provide: name, email, password, phone
   ├─ Select: adminType = "movie_admin"
   ├─ Enter: adminSecret
   └─ Receive: OTP via email

2. Verify Email
   ├─ Enter: OTP code
   └─ Receive: JWT token

3. Login to Dashboard
   ├─ Fetch: Permissions
   └─ See: Only "Movies" in navigation

4. View Dashboard
   ├─ See: Movie statistics only
   ├─ See: Movie charts
   └─ Don't see: Other resource stats

5. Manage Movies
   ├─ ✅ View all movies
   ├─ ✅ Create new movie
   ├─ ✅ Edit existing movie
   └─ ✅ Delete movie

6. Try to Access Events
   ├─ Click: Events link (not visible)
   ├─ Direct URL: /api/admin/events
   └─ ❌ Receive: 403 Forbidden

7. Check Permissions
   ├─ GET: /api/admin/permissions
   └─ See: { movies: [read, create, update, delete] }
```

## 🎨 Visual Permission Hierarchy

```
                    ┌─────────────────┐
                    │  Super Admin    │
                    │  (Full Access)  │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ Movie Admin   │    │ Event Admin   │    │ Dining Admin  │
│ - Movies      │    │ - Events      │    │ - Dining      │
└───────────────┘    └───────────────┘    └───────────────┘

        ▼                    ▼                    ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ Play Admin    │    │ Sport Admin   │    │Activity Admin │
│ - Plays       │    │ - Sports      │    │ - Activities  │
└───────────────┘    └───────────────┘    └───────────────┘

Each specialized admin has:
├─ Read: View their resources
├─ Create: Add new items
├─ Update: Edit existing items
└─ Delete: Remove items
```

## 🔐 Security Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                      Security Layers                             │
└─────────────────────────────────────────────────────────────────┘

Layer 1: Admin Secret
         └─ Prevents unauthorized admin creation

Layer 2: Email Verification
         └─ Ensures valid email address

Layer 3: JWT Authentication
         └─ Validates user identity

Layer 4: Admin Role Check
         └─ Ensures user is an admin

Layer 5: Admin Verification
         └─ Checks isAdminVerified flag

Layer 6: Permission Check
         └─ Validates resource access

Layer 7: Action Check
         └─ Validates specific action (CRUD)

         ┌──────────────────┐
         │  Request Allowed │
         └──────────────────┘
```

This multi-layered approach ensures maximum security and proper access control.
