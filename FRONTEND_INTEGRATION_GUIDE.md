# Frontend Integration Guide for RBAC Admin System

## Overview

This guide helps frontend developers integrate the new Role-Based Access Control (RBAC) system into the admin dashboard.

## Key Changes

### 1. Admin Signup Form

Add an admin type selector to your signup form:

```tsx
// AdminSignupForm.tsx
import { useState } from 'react';

const ADMIN_TYPES = [
  { value: 'super_admin', label: 'Super Administrator', description: 'Full access to all resources' },
  { value: 'movie_admin', label: 'Movie Administrator', description: 'Manage movies only' },
  { value: 'event_admin', label: 'Event Administrator', description: 'Manage events only' },
  { value: 'dining_admin', label: 'Dining Administrator', description: 'Manage dining venues only' },
  { value: 'play_admin', label: 'Play Administrator', description: 'Manage plays only' },
  { value: 'sport_admin', label: 'Sport Administrator', description: 'Manage sports events only' },
  { value: 'activity_admin', label: 'Activity Administrator', description: 'Manage activities only' },
];

export function AdminSignupForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    adminSecret: '',
    adminType: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          isAdmin: true,
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        // Redirect to OTP verification
        navigate('/verify-otp', { state: { email: data.email } });
      } else {
        setError(data.error);
      }
    } catch (error) {
      setError('Signup failed. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Full Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />
      
      <input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        required
      />
      
      <input
        type="password"
        placeholder="Password"
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        required
      />
      
      <input
        type="tel"
        placeholder="Phone Number"
        value={formData.phone}
        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        required
      />
      
      <input
        type="password"
        placeholder="Admin Secret Key"
        value={formData.adminSecret}
        onChange={(e) => setFormData({ ...formData, adminSecret: e.target.value })}
        required
      />
      
      <select
        value={formData.adminType}
        onChange={(e) => setFormData({ ...formData, adminType: e.target.value })}
        required
      >
        <option value="">Select Admin Type</option>
        {ADMIN_TYPES.map((type) => (
          <option key={type.value} value={type.value}>
            {type.label}
          </option>
        ))}
      </select>
      
      <button type="submit">Create Admin Account</button>
    </form>
  );
}
```

### 2. Store Admin Info After Login

Update your auth context/store to include `adminType`:

```tsx
// authContext.tsx
interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  adminType?: string; // NEW
  phone?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  permissions: AdminPermissions | null; // NEW
}

interface AdminPermissions {
  adminType: string;
  displayName: string;
  permissions: Record<string, string[]>;
  accessibleResources: string[];
}

// After login, fetch permissions
const login = async (email: string, password: string) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  if (response.ok) {
    setToken(data.token);
    setUser(data.user);
    
    // Fetch permissions if admin
    if (data.user.role === 'admin') {
      await fetchPermissions(data.token);
    }
  }
};

const fetchPermissions = async (token: string) => {
  const response = await fetch('/api/admin/permissions', {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  setPermissions(data);
};
```

### 3. Permission-Based Navigation

Show/hide navigation items based on accessible resources:

```tsx
// AdminSidebar.tsx
import { useAuth } from './authContext';

export function AdminSidebar() {
  const { permissions } = useAuth();
  
  if (!permissions) return null;

  const { accessibleResources, displayName } = permissions;

  return (
    <nav>
      <h2>{displayName}</h2>
      
      <ul>
        {/* Dashboard - always visible */}
        <li>
          <Link to="/admin/dashboard">Dashboard</Link>
        </li>

        {/* Movies */}
        {accessibleResources.includes('movies') && (
          <li>
            <Link to="/admin/movies">Movies</Link>
          </li>
        )}

        {/* Events */}
        {accessibleResources.includes('events') && (
          <li>
            <Link to="/admin/events">Events</Link>
          </li>
        )}

        {/* Dining */}
        {accessibleResources.includes('dining') && (
          <li>
            <Link to="/admin/dining">Dining</Link>
          </li>
        )}

        {/* Plays */}
        {accessibleResources.includes('plays') && (
          <li>
            <Link to="/admin/plays">Plays</Link>
          </li>
        )}

        {/* Sports */}
        {accessibleResources.includes('sports') && (
          <li>
            <Link to="/admin/sports">Sports</Link>
          </li>
        )}

        {/* Activities */}
        {accessibleResources.includes('activities') && (
          <li>
            <Link to="/admin/activities">Activities</Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
```

### 4. Permission-Based UI Elements

Show/hide buttons based on specific permissions:

```tsx
// MoviesList.tsx
import { useAuth } from './authContext';

export function MoviesList() {
  const { permissions } = useAuth();
  
  const canCreate = permissions?.permissions.movies?.includes('create');
  const canUpdate = permissions?.permissions.movies?.includes('update');
  const canDelete = permissions?.permissions.movies?.includes('delete');

  return (
    <div>
      <h1>Movies</h1>
      
      {canCreate && (
        <button onClick={handleCreate}>Add New Movie</button>
      )}

      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Genre</th>
            <th>Status</th>
            {(canUpdate || canDelete) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {movies.map((movie) => (
            <tr key={movie.id}>
              <td>{movie.title}</td>
              <td>{movie.genre}</td>
              <td>{movie.isActive ? 'Active' : 'Inactive'}</td>
              {(canUpdate || canDelete) && (
                <td>
                  {canUpdate && (
                    <button onClick={() => handleEdit(movie.id)}>Edit</button>
                  )}
                  {canDelete && (
                    <button onClick={() => handleDelete(movie.id)}>Delete</button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### 5. Route Protection

Protect routes based on permissions:

```tsx
// ProtectedRoute.tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from './authContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  resource: string;
  action?: string;
}

export function ProtectedRoute({ children, resource, action = 'read' }: ProtectedRouteProps) {
  const { user, permissions } = useAuth();

  // Not logged in
  if (!user) {
    return <Navigate to="/login" />;
  }

  // Not an admin
  if (user.role !== 'admin') {
    return <Navigate to="/" />;
  }

  // No permissions loaded yet
  if (!permissions) {
    return <div>Loading...</div>;
  }

  // Check if user has access to this resource
  if (!permissions.accessibleResources.includes(resource)) {
    return <Navigate to="/admin/unauthorized" />;
  }

  // Check specific action permission if provided
  if (action && !permissions.permissions[resource]?.includes(action)) {
    return <Navigate to="/admin/unauthorized" />;
  }

  return <>{children}</>;
}

// Usage in routes
<Route
  path="/admin/movies"
  element={
    <ProtectedRoute resource="movies">
      <MoviesList />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/movies/create"
  element={
    <ProtectedRoute resource="movies" action="create">
      <CreateMovie />
    </ProtectedRoute>
  }
/>
```

### 6. Dashboard Stats Display

Filter dashboard stats based on admin type:

```tsx
// AdminDashboard.tsx
import { useEffect, useState } from 'react';
import { useAuth } from './authContext';

export function AdminDashboard() {
  const { token, permissions } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const response = await fetch('/api/admin/stats', {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await response.json();
    setStats(data.stats);
  };

  if (!stats || !permissions) return <div>Loading...</div>;

  return (
    <div>
      <h1>Dashboard - {permissions.displayName}</h1>

      <div className="stats-grid">
        {/* Movies Stats */}
        {stats.totalMovies !== undefined && (
          <div className="stat-card">
            <h3>Movies</h3>
            <p>Total: {stats.totalMovies}</p>
            <p>Active: {stats.activeMovies}</p>
          </div>
        )}

        {/* Events Stats */}
        {stats.totalEvents !== undefined && (
          <div className="stat-card">
            <h3>Events</h3>
            <p>Total: {stats.totalEvents}</p>
            <p>Active: {stats.activeEvents}</p>
          </div>
        )}

        {/* Dining Stats */}
        {stats.totalDining !== undefined && (
          <div className="stat-card">
            <h3>Dining</h3>
            <p>Total: {stats.totalDining}</p>
            <p>Active: {stats.activeDining}</p>
          </div>
        )}

        {/* Plays Stats */}
        {stats.totalPlays !== undefined && (
          <div className="stat-card">
            <h3>Plays</h3>
            <p>Total: {stats.totalPlays}</p>
            <p>Active: {stats.activePlays}</p>
          </div>
        )}

        {/* Sports Stats */}
        {stats.totalSports !== undefined && (
          <div className="stat-card">
            <h3>Sports</h3>
            <p>Total: {stats.totalSports}</p>
            <p>Active: {stats.activeSports}</p>
          </div>
        )}

        {/* Activities Stats */}
        {stats.totalActivities !== undefined && (
          <div className="stat-card">
            <h3>Activities</h3>
            <p>Total: {stats.totalActivities}</p>
            <p>Active: {stats.activeActivities}</p>
          </div>
        )}

        {/* User Stats (Super Admin Only) */}
        {stats.totalUsers !== undefined && (
          <div className="stat-card">
            <h3>Users</h3>
            <p>Total: {stats.totalUsers}</p>
            <p>Verified: {stats.verifiedUsers}</p>
            <p>Rate: {stats.verificationRate}%</p>
          </div>
        )}
      </div>

      {/* Charts */}
      {stats.peakHours && (
        <div className="chart">
          <h3>Peak Hours</h3>
          {/* Render chart with stats.peakHours */}
        </div>
      )}

      {stats.weeklyTrend && (
        <div className="chart">
          <h3>Weekly Trend</h3>
          {/* Render chart with stats.weeklyTrend */}
        </div>
      )}

      {stats.categoryBreakdown && (
        <div className="chart">
          <h3>Category Breakdown</h3>
          {/* Render chart with stats.categoryBreakdown */}
        </div>
      )}
    </div>
  );
}
```

### 7. Error Handling

Handle permission errors gracefully:

```tsx
// api.ts
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  
  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    // Handle permission errors
    if (response.status === 403) {
      if (data.requiredPermission) {
        throw new Error(
          `Access denied. Required permission: ${data.requiredPermission}. Your role: ${data.yourRole}`
        );
      }
      throw new Error(data.error || 'Access denied');
    }

    // Handle other errors
    throw new Error(data.error || 'Request failed');
  }

  return data;
}
```

### 8. Unauthorized Page

Create a page for unauthorized access:

```tsx
// UnauthorizedPage.tsx
import { Link } from 'react-router-dom';
import { useAuth } from './authContext';

export function UnauthorizedPage() {
  const { permissions } = useAuth();

  return (
    <div className="unauthorized-page">
      <h1>Access Denied</h1>
      <p>You don't have permission to access this resource.</p>
      
      {permissions && (
        <div>
          <p>Your role: <strong>{permissions.displayName}</strong></p>
          <p>You have access to:</p>
          <ul>
            {permissions.accessibleResources.map((resource) => (
              <li key={resource}>{resource}</li>
            ))}
          </ul>
        </div>
      )}

      <Link to="/admin/dashboard">Go to Dashboard</Link>
    </div>
  );
}
```

## API Endpoints Reference

### Authentication
- `POST /api/auth/signup` - Create admin account (requires `adminType`)
- `POST /api/auth/verify-otp` - Verify email
- `POST /api/auth/login` - Login (returns `adminType` in user object)

### Admin
- `GET /api/admin/permissions` - Get current admin's permissions
- `GET /api/admin/stats` - Get dashboard stats (filtered by admin type)
- `GET /api/admin/movies` - List movies (requires `movies:read`)
- `POST /api/admin/movies` - Create movie (requires `movies:create`)
- `PUT /api/admin/movies/:id` - Update movie (requires `movies:update`)
- `DELETE /api/admin/movies/:id` - Delete movie (requires `movies:delete`)

(Same pattern for events, dining, plays, sports, activities)

## TypeScript Types

```typescript
// types/admin.ts
export type AdminType = 
  | 'super_admin'
  | 'movie_admin'
  | 'event_admin'
  | 'dining_admin'
  | 'play_admin'
  | 'sport_admin'
  | 'activity_admin';

export type ResourceType = 
  | 'movies'
  | 'events'
  | 'dining'
  | 'plays'
  | 'sports'
  | 'activities';

export type ActionType = 'read' | 'create' | 'update' | 'delete';

export interface AdminPermissions {
  adminType: AdminType;
  displayName: string;
  permissions: Record<ResourceType, ActionType[]>;
  accessibleResources: ResourceType[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  adminType?: AdminType;
  phone?: string;
}
```

## Testing Checklist

- [ ] Admin signup form includes admin type selector
- [ ] Login stores admin type in user object
- [ ] Permissions are fetched after login
- [ ] Navigation shows only accessible resources
- [ ] Buttons are hidden based on permissions
- [ ] Routes are protected based on permissions
- [ ] Dashboard shows only relevant stats
- [ ] 403 errors are handled gracefully
- [ ] Unauthorized page is displayed when needed
- [ ] All admin types can access their resources
- [ ] All admin types are blocked from other resources

## Common Issues

### Issue: "Admin type is required"
**Solution**: Make sure `adminType` is included in the signup request body.

### Issue: "Access denied" after login
**Solution**: Verify the admin account is verified (OTP) and `isAdminVerified` is true.

### Issue: Navigation not updating
**Solution**: Ensure permissions are fetched after login and stored in state.

### Issue: 403 errors on valid resources
**Solution**: Check that the permission middleware is correctly applied to routes.

## Support

For questions or issues, refer to:
- `Backend/RBAC_ADMIN_SYSTEM.md` - Complete RBAC documentation
- Backend team for API-related questions
- DevOps team for environment variable setup
