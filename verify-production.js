#!/usr/bin/env node

/**
 * Production Readiness Verification Script
 * Checks if the application is ready for production deployment
 */

import fs from 'fs';
import path from 'path';

const log = (message) => console.log(`[VERIFY] ${message}`);
const error = (message) => console.error(`[VERIFY ERROR] ${message}`);

let allChecks = true;

function checkFile(filePath, description) {
  if (fs.existsSync(filePath)) {
    log(`✅ ${description}: ${filePath}`);
    return true;
  } else {
    error(`❌ Missing ${description}: ${filePath}`);
    return false;
  }
}

function checkDirectory(dirPath, description) {
  if (fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory()) {
    const files = fs.readdirSync(dirPath);
    if (files.length > 0) {
      log(`✅ ${description}: ${dirPath} (${files.length} files)`);
      return true;
    } else {
      error(`❌ Empty ${description}: ${dirPath}`);
      return false;
    }
  } else {
    error(`❌ Missing ${description}: ${dirPath}`);
    return false;
  }
}

log('Starting production readiness verification...');

// Check package.json scripts
if (checkFile('package.json', 'Package configuration')) {
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    if (packageJson.scripts?.build) {
      log('✅ Build script found');
    } else {
      error('❌ Missing build script in package.json');
      allChecks = false;
    }
    
    if (packageJson.scripts?.start) {
      log('✅ Start script found');
    } else {
      error('❌ Missing start script in package.json');
      allChecks = false;
    }
  } catch (e) {
    error('❌ Cannot parse package.json');
    allChecks = false;
  }
} else {
  allChecks = false;
}

// Check source files
allChecks &= checkFile('server/index.ts', 'Server entry point');
allChecks &= checkFile('vite.config.ts', 'Vite configuration');
allChecks &= checkFile('production-start.js', 'Production start script');

// Check build directory
if (checkDirectory('dist', 'Build output directory')) {
  allChecks &= checkFile('dist/index.js', 'Built server file');
  allChecks &= checkDirectory('dist/public', 'Built client files');
} else {
  allChecks = false;
}

// Check for required environment variables (in production context)
const requiredEnvVars = ['DATABASE_URL'];
for (const envVar of requiredEnvVars) {
  if (process.env[envVar]) {
    log(`✅ Environment variable ${envVar} is set`);
  } else {
    log(`⚠️  Environment variable ${envVar} not set (OK in development)`);
  }
}

log('='.repeat(50));

if (allChecks) {
  log('✅ ALL CHECKS PASSED - Application is ready for production deployment!');
  log('✅ Production start script will automatically:');
  log('   • Detect deployment context');
  log('   • Build if necessary');
  log('   • Start in production mode');
  process.exit(0);
} else {
  error('❌ CHECKS FAILED - Application is NOT ready for deployment');
  error('   Please fix the issues above before deploying');
  process.exit(1);
}