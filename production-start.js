#!/usr/bin/env node

/**
 * Smart Production Deployment Script for TEFM Church Website
 * This script detects the deployment context and ensures production mode
 * regardless of how it's called (dev, start, or deployment)
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const log = (message) => console.log(`[DEPLOY] ${new Date().toISOString()} ${message}`);

// Detect if we're in a deployment context vs development
const isDeployment = process.env.REPLIT_DEPLOYMENT === 'true' ||
                    process.env.NODE_ENV === 'production' ||
                    process.argv.includes('--production') ||
                    !process.env.REPLIT_DEV_DOMAIN; // No dev domain means we're in deployment

log(`Deployment context detected: ${isDeployment}`);
log(`Current NODE_ENV: ${process.env.NODE_ENV}`);
log(`REPLIT_DEPLOYMENT: ${process.env.REPLIT_DEPLOYMENT}`);

if (isDeployment) {
  // Force production environment for deployment
  process.env.NODE_ENV = 'production';
  log('Starting in PRODUCTION mode for deployment...');

  // Ensure uploads directory exists in production
  const uploadsDir = path.join(__dirname, 'public', 'uploads');

  console.log('🔧 Production startup: Setting up uploads directory...');

  try {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log('✅ Created uploads directory:', uploadsDir);
    } else {
      console.log('✅ Uploads directory exists:', uploadsDir);
    }

    // List existing files
    const files = fs.readdirSync(uploadsDir);
    console.log(`📁 Found ${files.length} existing files in uploads directory`);

    if (files.length > 0) {
      console.log('📸 Existing files:', files.slice(0, 5).join(', ') + (files.length > 5 ? '...' : ''));
    }

    // Test write permissions
    const testFile = path.join(uploadsDir, 'test-production-write.txt');
    fs.writeFileSync(testFile, 'test');
    fs.unlinkSync(testFile);
    console.log('✅ Uploads directory has write permissions');

    // Check if build exists
    const distPath = path.resolve(process.cwd(), 'dist');
    const buildExists = fs.existsSync(path.join(distPath, 'server', 'index.js')); // Adjusted path for server/index.js

    if (!buildExists) {
      log('Build files not found, running build first...');
      const buildProcess = spawn('node', ['build.js'], {
        stdio: 'inherit',
        env: { ...process.env, NODE_ENV: 'production' }
      });

      buildProcess.on('close', (code) => {
        if (code !== 0) {
          log(`Build failed with code ${code}`);
          process.exit(1);
        }
        startProduction();
      });
    } else {
      log('Build files found, starting production server...');
      startProduction();
    }
  } catch (error) {
    console.error('❌ Production startup error:', error);
    log('📁 Attempting to start server anyway...');
    // Fallback to starting the server even if directory setup fails
    startProduction();
  }
} else {
  // In development, run the normal dev command
  log('Starting in DEVELOPMENT mode...');
  process.env.NODE_ENV = 'development';

  const devProcess = spawn('tsx', ['server/index.ts'], {
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'development' }
  });

  devProcess.on('close', (code) => {
    process.exit(code);
  });
}

function startProduction() {
  log('Starting production server...');
  const startProcess = spawn('node', ['dist/server/index.js'], { // Adjusted path for server/index.js
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production' }
  });

  startProcess.on('close', (code) => {
    log(`Production server exited with code ${code}`);
    process.exit(code);
  });

  startProcess.on('error', (error) => {
    log(`Failed to start production server: ${error.message}`);
    process.exit(1);
  });
}