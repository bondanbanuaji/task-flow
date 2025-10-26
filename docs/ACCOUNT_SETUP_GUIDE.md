# Account Registration Setup Guide

This document explains how to set up account registration functionality that connects the frontend, backend, and database in the TaskFlow application.

## Overview

The TaskFlow application uses Supabase for authentication and database management. The account registration flow works as follows:

1. User submits registration form on the frontend
2. Frontend sends registration data to the backend API
3. Backend registers the user with Supabase Auth
4. Backend optionally creates a corresponding record in the custom users table
5. Backend returns user data and session information to frontend
6. Frontend stores session data and redirects user

## Setup Requirements

### 1. Environment Variables

First, you need to configure your environment variables in both backend and frontend:

**Backend (.env file):**
```
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PORT=3001
```

**Frontend (.env file):**
```
PUBLIC_SUPABASE_URL=your_supabase_project_url
PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
BACKEND_URL=http://localhost:3001
```

### 2. Database Schema

The database schema has been configured to work with Supabase Auth. The `users` table is linked to Supabase's authentication system:

```sql
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY, -- Links to Supabase Auth user ID
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Registration Flow

### 1. Frontend Registration Page

The registration page (`frontend/src/pages/register.astro`) collects user information:

- Email address
- Password
- Password confirmation

When the form is submitted, it calls the `authAPI.register()` function with the provided credentials.

### 2. API Communication

The frontend uses `frontend/src/utils/api.js` to communicate with the backend:

```javascript
// In api.js
const API_BASE_URL = process.env.BACKEND_URL || 'http://localhost:3001/api';

export const authAPI = {
  async register(email, password, name) {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    return response.json();
  }
};
```

### 3. Backend Processing

The backend processes registration requests through `backend/src/routes/auth.js`:

1. Validates required fields (email, password)
2. Uses Supabase JavaScript client to create an account via `supabase.auth.signUp()`
3. If successful, optionally creates a record in the custom `users` table using the service role key
4. Returns user data and session information

### 4. Database Integration

After successful authentication creation, the system optionally creates a record in the custom users table:

```javascript
if (data.user && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  // Using service role key to bypass RLS for creating user record
  const supabaseServiceUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseService = createClient(supabaseServiceUrl, supabaseServiceKey);

  // Insert user into the custom users table
  const { error: insertError } = await supabaseService
    .from('users')
    .insert([{
      id: data.user.id,  // This links to the Supabase Auth user ID
      email: data.user.email,
      name: name || null
    }], { 
      onConflict: 'id', // Handle potential conflicts if user already exists
      ignoreDuplicates: true
    });
}
```

## Security Considerations

- The service role key is used only for schema changes and bypassing Row Level Security (RLS) for creating user records
- Regular authentication operations use the anonymous key
- User passwords are securely handled by Supabase Auth (encrypted and never accessible to the application)
- Row Level Security (RLS) policies prevent users from accessing data that doesn't belong to them

## Frontend Session Management

After successful registration:

1. The frontend stores user information in localStorage
2. The Supabase session is automatically managed by the Supabase client library
3. The user is redirected to the main application page

## Troubleshooting

### Common Issues

1. **Registration fails with "invalid input syntax for type uuid"**
   - Make sure the Supabase service role key is correctly configured
   - Ensure the users table schema matches what's expected

2. **"Missing Supabase configuration" error**
   - Verify that all required environment variables are set in the backend .env file

3. **Registration succeeds but user data doesn't appear in custom users table**
   - Check that the SUPABASE_SERVICE_ROLE_KEY is properly set
   - Verify that the Supabase client can access the database

### Testing the Connection

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

3. Navigate to http://localhost:4321/register in your browser
4. Register a new account and verify that:
   - The account is created in Supabase Auth
   - A corresponding record appears in the custom users table
   - The user is redirected to the main application page