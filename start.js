import { spawn } from 'child_process';

function log(message) {
  console.log(`[${new Date().toLocaleString()}] ${message}`);
}

function startServer() {
  log('🚀 Starting production server...');

  // Set production environment
  process.env.NODE_ENV = 'production';

  // Start the server
  const server = spawn('node', ['dist/index.js'], {
    stdio: 'inherit',
    env: process.env
  });

  server.on('error', (error) => {
    log(`❌ Failed to start production server: ${error.message}`);
    process.exit(1);
  });

  server.on('exit', (code) => {
    if (code !== 0) {
      log(`❌ Production server exited with code ${code}`);
      process.exit(code);
    }
  });

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    log('🛑 Received SIGINT, shutting down gracefully...');
    server.kill('SIGINT');
  });

  process.on('SIGTERM', () => {
    log('🛑 Received SIGTERM, shutting down gracefully...');
    server.kill('SIGTERM');
  });
}

// Check if build exists
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (!fs.existsSync(path.join(__dirname, 'dist', 'index.js'))) {
  log('❌ Build not found. Please run "npm run build" first.');
  process.exit(1);
}

startServer();