const { Pool } = require('pg');
require('dotenv').config();

// Extract connection details from Supabase URL
function parseSupabaseUrl(supabaseUrl) {
  const url = new URL(supabaseUrl);
  const host = url.hostname;
  const port = url.port || 5432;
  const pathname = url.pathname.length > 1 ? url.pathname.substring(1) : 'postgres'; // Usually postgres
  const userPass = url.username && url.password 
    ? { user: url.username, password: url.password } 
    : { user: 'postgres', password: process.env.SUPABASE_SERVICE_ROLE_KEY };

  // Extract database name from URL path
  const pathParts = url.pathname.split('/');
  const database = pathParts[pathParts.length - 1] || 'postgres';

  return { 
    host, 
    port, 
    database,
    user: userPass.user,
    password: userPass.password
  };
}

async function clearDatabaseData() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseServiceRoleKey) {
    console.error('Error: SUPABASE_SERVICE_ROLE_KEY is required in your .env file');
    console.log('You can find this in your Supabase dashboard under Project Settings > API');
    return;
  }

  // Parse the Supabase URL to get connection details
  const connectionDetails = parseSupabaseUrl(supabaseUrl);
  
  // Create a connection pool with the service role key
  const connectionString = `postgresql://postgres:${encodeURIComponent(supabaseServiceRoleKey)}@${connectionDetails.host}:${connectionDetails.port}/postgres`;
  
  const pool = new Pool({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }, // Required for Supabase
  });

  try {
    const client = await pool.connect();

    console.log('Connected to Supabase database!');
    console.log('Clearing data from users and tasks tables...');

    // Remove Row Level Security for no-auth version
    await client.query('ALTER TABLE users DISABLE ROW LEVEL SECURITY;');
    await client.query('ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;');

    // Drop the policies that depend on auth
    await client.query('DROP POLICY IF EXISTS "Users can view own profile" ON users;');
    await client.query('DROP POLICY IF EXISTS "Users can update own profile" ON users;');
    await client.query('DROP POLICY IF EXISTS "Users can view own tasks" ON tasks;');
    await client.query('DROP POLICY IF EXISTS "Users can insert own tasks" ON tasks;');
    await client.query('DROP POLICY IF EXISTS "Users can update own tasks" ON tasks;');
    await client.query('DROP POLICY IF EXISTS "Users can delete own tasks" ON tasks;');

    // Truncate the tables to clear all data, preserving structure
    await client.query('TRUNCATE TABLE tasks RESTART IDENTITY CASCADE;');
    await client.query('TRUNCATE TABLE users RESTART IDENTITY CASCADE;');

    console.log('✅ Database cleared successfully!');
    console.log('Tables cleared:');
    console.log('- users (all data removed)');
    console.log('- tasks (all data removed)');
    console.log('');
    console.log('Row Level Security has been disabled');
    console.log('Auth-related policies have been dropped');

    client.release();
  } catch (error) {
    console.error('Error clearing database:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      stack: error.stack
    });
  } finally {
    await pool.end();
  }
}

// For running directly from command line
if (require.main === module) {
  clearDatabaseData();
}

module.exports = { clearDatabaseData };