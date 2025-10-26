const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();

// Supabase client initialization
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

// Validate environment variables
if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Missing Supabase configuration. Please set SUPABASE_URL and SUPABASE_ANON_KEY in your .env file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
console.log('✅ Supabase client initialized successfully.');

// Enhanced CORS configuration for frontend integration
app.use(cors({
  origin: [
    'http://localhost:4321', // Default Astro port
    'http://localhost:3000', // Common React port
    'http://localhost:3001', // Our backend port
    process.env.FRONTEND_URL || ''
  ].filter(Boolean), // Remove empty strings
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type', 
    'Accept', 
    'X-Requested-With',
    'Access-Control-Allow-Origin'
  ]
}));

// Handle preflight requests explicitly to ensure CORS works properly
app.options('*', cors());

// Additional middleware for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Ensure express.json() is used with proper configuration for JSON data
app.use(express.json({ 
  limit: '10mb',
  type: 'application/json'
}));

// Routes
app.use('/api/tasks', require('./routes/tasks'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'TaskFlow Backend is running!',
    timestamp: new Date().toISOString(),
    supabaseConnected: !!supabaseUrl
  });
});

// Graceful error handling for server startup
const PORT = parseInt(process.env.PORT) || 3001;
const server = app.listen(PORT, () => {
  console.log(`✅ TaskFlow Backend server is running on port ${PORT}`);
  console.log(`📍 Frontend URL: http://localhost:4321`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
});

// Handle server errors, particularly EADDRINUSE
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.log(`⚠️  Port ${PORT} is already in use. Trying alternative ports...`);
    
    // Try alternative ports
    const alternativePorts = [3002, 3003, 3004, 4000, 4001, 4002];
    let attempt = 0;
    
    const tryNextPort = () => {
      if (attempt < alternativePorts.length) {
        const nextPort = alternativePorts[attempt];
        attempt++;
        
        console.log(`Attempting to start server on port ${nextPort}...`);
        const newServer = app.listen(nextPort, () => {
          console.log(`✅ TaskFlow Backend server is now running on port ${nextPort}`);
          console.log(`📍 Frontend URL: http://localhost:4321`);
          console.log(`📍 Health check: http://localhost:${nextPort}/api/health`);
        });
        
        // Add error listener to new server as well
        newServer.on('error', (err) => {
          if (err.code === 'EADDRINUSE') {
            console.log(`⚠️  Port ${nextPort} is also in use. Trying next port...`);
            tryNextPort();
          } else {
            console.error('Server error:', err);
          }
        });
      } else {
        console.error('❌ All ports are in use. Please free up a port and restart the server.');
        process.exit(1);
      }
    };
    
    tryNextPort();
  } else {
    console.error('❌ Server error:', error);
  }
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down server gracefully...');
  server.close(() => {
    console.log('Process terminated.');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down server gracefully...');
  server.close(() => {
    console.log('Process terminated.');
  });
});