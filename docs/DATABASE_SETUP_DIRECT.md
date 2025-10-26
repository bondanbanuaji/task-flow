# Database Setup for Fullstack Integration (Frontend + Backend + Supabase)

This guide explains how to set up the database schema to ensure proper integration between the frontend (Astro.js), backend (Express.js), and Supabase database in your TaskFlow application.

## ⚠️ Important Security Note

**DO NOT** use the service role key in a production application client-side or commit it to version control. The service role key has full access to your database and should only be used in secure server environments.

## How to Get Your Service Role Key

1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Navigate to Settings → API
4. Copy the "Service Role Key" (not the anon key)
5. Add it to your backend `.env` file as `SUPABASE_SERVICE_ROLE_KEY`

## SQL Code for Complete Integration

To ensure proper integration between frontend and backend, execute these SQL commands in your Supabase SQL Editor:

```sql
-- Enable UUID extension for auto-generated IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table that integrates with Supabase Auth
-- This table works in conjunction with Supabase's authentication system
CREATE TABLE users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,           -- Links to Supabase Auth user ID
  email VARCHAR(255) UNIQUE NOT NULL,                       -- User's email address
  name VARCHAR(255),                                        -- Optional user name
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),        -- Record creation timestamp
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()         -- Record update timestamp
);

-- Create tasks table with proper relationships
CREATE TABLE tasks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,           -- Unique task identifier
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- Links to user who owns the task
  title VARCHAR(255) NOT NULL,                              -- Task title
  description TEXT,                                         -- Optional task description
  priority VARCHAR(20) DEFAULT 'medium',                    -- Task priority (low, medium, high)
  due_date TIMESTAMP WITH TIME ZONE,                        -- Optional due date
  completed BOOLEAN DEFAULT FALSE,                          -- Task completion status
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),        -- Task creation timestamp
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()         -- Task update timestamp
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_completed ON tasks(completed);
CREATE INDEX idx_tasks_created_at ON tasks(created_at);

-- Enable Row Level Security (RLS) for data protection
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create RLS policies to ensure users can only access their own data
-- Users table policies
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Tasks table policies
CREATE POLICY "Users can view own tasks" ON tasks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tasks" ON tasks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks" ON tasks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks" ON tasks
  FOR DELETE USING (auth.uid() = user_id);

-- Create trigger function for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$ language 'plpgsql';

-- Apply the trigger function to both tables
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at 
    BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## Integration Flow

This schema enables seamless communication between your frontend and backend:

### 1. Authentication Flow
- Frontend (Astro.js) collects user credentials
- Backend (Express.js) sends credentials to Supabase Auth
- Supabase Auth creates user account
- Backend optionally creates record in `users` table with additional user info

### 2. Task Management Flow
- Frontend sends task data to backend API
- Backend validates user authentication
- Backend stores/retrieves tasks from Supabase `tasks` table
- RLS ensures users only access their own tasks

### 3. Security Integration
- Supabase Auth handles user authentication
- Row Level Security (RLS) prevents unauthorized data access
- Backend uses service role key only for creating user records in the custom `users` table
- Frontend uses session tokens for authenticated requests

## Required Environment Variables

### Backend (.env file):
```
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PORT=3001
```

### Frontend (.env file):
```
PUBLIC_SUPABASE_URL=your_supabase_project_url
PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
BACKEND_URL=http://localhost:3001
```

## Database Schema Overview

### Users Table
- `id`: UUID, Primary Key (auto-generated, links to Supabase Auth)
- `email`: VARCHAR(255), Unique, Not Null
- `name`: VARCHAR(255), Nullable (additional user info)
- `created_at`: Timestamp, Defaults to NOW()
- `updated_at`: Timestamp, Defaults to NOW()

### Tasks Table
- `id`: UUID, Primary Key (auto-generated)
- `user_id`: UUID, Foreign Key to Users Table, Cascade Delete
- `title`: VARCHAR(255), Not Null
- `description`: TEXT, Nullable
- `priority`: VARCHAR(20), Defaults to 'medium'
- `due_date`: Timestamp, Nullable
- `completed`: BOOLEAN, Defaults to FALSE
- `created_at`: Timestamp, Defaults to NOW()
- `updated_at`: Timestamp, Defaults to NOW()

## Security Features
- Row Level Security (RLS) ensures users can only access their own data
- Proper indexes for optimized query performance
- Automatic updated_at timestamp management
- Integration with Supabase Auth for secure authentication
- Service role key used only for server-side operations

## Testing the Integration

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
   - A corresponding record appears in the `users` table
   - You can create and manage tasks in the `tasks` table
   - Only your own tasks are visible to you