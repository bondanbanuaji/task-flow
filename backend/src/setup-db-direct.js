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

async function setupDatabase() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseServiceRoleKey) {
    console.error('Error: SUPABASE_SERVICE_ROLE_KEY is required in your .env file');
    console.log('You can find this in your Supabase dashboard under Project Settings > API');
    return;
  }
  
  // For Supabase, we typically connect directly using the service role key
  // Extract the project ref from the URL
  const url = new URL(supabaseUrl);
  const projectRef = url.hostname.split('.')[0];
  
  // Supabase connection string for direct DB access
  const connectionString = `postgresql://postgres:${encodeURIComponent(supabaseServiceRoleKey)}@${url.hostname}:5432/postgres`;
  
  // Create a connection pool
  const pool = new Pool({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }, // Required for Supabase
  });
  
  // Create tables using raw SQL
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      name VARCHAR(255),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `;

  const createTasksTable = `
    CREATE TABLE IF NOT EXISTS tasks (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      priority VARCHAR(20) DEFAULT 'medium',
      due_date TIMESTAMP WITH TIME ZONE,
      completed BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `;

  const createUsersIndex = `
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  `;

  const createTasksIndexes = `
    CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
    CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
  `;

  // Remove Row Level Security since we're not using authentication
  // const enableRLSUsers = `ALTER TABLE users ENABLE ROW LEVEL SECURITY;`;
  // const enableRLSTasks = `ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;`;

  // Remove policies since we're not using authentication
  const policies = [];

  // Create trigger function
  const triggerFunction = `
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $
    BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
    END;
    $ language 'plpgsql';
  `;

  // Create triggers
  const userTrigger = `CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();`;

  const taskTrigger = `CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();`;

  try {
    const client = await pool.connect();
    
    console.log('Connected to Supabase database!');
    
    // Execute all SQL commands
    await client.query('BEGIN'); // Start transaction
    
    console.log('Creating users table...');
    await client.query(createUsersTable);
    
    console.log('Creating tasks table...');
    await client.query(createTasksTable);
    
    console.log('Creating indexes...');
    await client.query(createUsersIndex);
    await client.query(createTasksIndexes);
    
    console.log('Enabling Row Level Security...');
    await client.query(enableRLSUsers);
    await client.query(enableRLSTasks);
    
    console.log('Creating RLS policies...');
    for (const policy of policies) {
      await client.query(policy);
    }
    
    console.log('Creating update timestamp functions and triggers...');
    await client.query(triggerFunction);
    await client.query(userTrigger);
    await client.query(taskTrigger);
    
    await client.query('COMMIT'); // Commit transaction
    console.log('\n✅ Database setup completed successfully!');
    console.log('Tables created:');
    console.log('- users');
    console.log('- tasks');
    console.log('\nFeatures enabled:');
    console.log('- Row Level Security (RLS)');
    console.log('- Indexes for performance');
    console.log('- Automatic timestamp updates');
    
    client.release();
  } catch (error) {
    console.error('Error setting up database:', error.message);
    // Try to rollback in case of error
    try {
      await pool.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('Error during rollback:', rollbackError.message);
    }
  } finally {
    await pool.end();
  }
}

// For running directly from command line
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };