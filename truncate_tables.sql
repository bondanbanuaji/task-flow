-- Truncate users and tasks tables while preserving structure
-- First, disable Row Level Security temporarily
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;

-- Remove the foreign key constraint temporarily to allow truncating users first
ALTER TABLE tasks DROP CONSTRAINT tasks_user_id_fkey;

-- Truncate both tables
TRUNCATE TABLE tasks RESTART IDENTITY CASCADE;
TRUNCATE TABLE users RESTART IDENTITY CASCADE;

-- Re-add the foreign key constraint
ALTER TABLE tasks ADD CONSTRAINT tasks_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Optionally re-enable RLS if needed for your application
-- For a no-auth application, you may want to completely remove RLS:
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;