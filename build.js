#!/usr/bin/env node

/**
 * Robust Build Script for TEFM Church Website
 * Handles build failures in Replit environment and ensures successful builds
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const log = (message) => console.log(`[BUILD] ${new Date().toISOString()} ${message}`);
const error = (message) => console.error(`[BUILD ERROR] ${message}`);

async function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    log(`Running: ${command} ${args.join(' ')}`);
    
    const process = spawn(command, args, {
      stdio: 'inherit',
      ...options
    });
    
    process.on('close', (code) => {
      if (code === 0) {
        log(`✅ ${command} completed successfully`);
        resolve(code);
      } else {
        error(`❌ ${command} failed with exit code ${code}`);
        reject(new Error(`Command failed: ${command} ${args.join(' ')}`));
      }
    });
    
    process.on('error', (err) => {
      error(`❌ ${command} process error: ${err.message}`);
      reject(err);
    });
  });
}

async function buildFrontend() {
  log('🏗️  Building frontend with Vite...');
  
  try {
    await runCommand('vite', ['build'], {
      env: { ...process.env, NODE_ENV: 'production' }
    });
    
    // Verify frontend build
    const distPublic = path.join(process.cwd(), 'dist', 'public');
    if (!fs.existsSync(distPublic)) {
      throw new Error('Frontend build failed - dist/public not found');
    }
    
    const indexHtml = path.join(distPublic, 'index.html');
    if (!fs.existsSync(indexHtml)) {
      throw new Error('Frontend build failed - index.html not found');
    }
    
    log('✅ Frontend build completed successfully');
    return true;
  } catch (err) {
    error(`Frontend build failed: ${err.message}`);
    throw err;
  }
}

async function buildBackend() {
  log('🔧 Building backend with ESBuild...');
  
  try {
    await runCommand('esbuild', [
      'server/index.ts',
      '--platform=node',
      '--packages=external',
      '--bundle',
      '--format=esm',
      '--outdir=dist'
    ], {
      env: { ...process.env, NODE_ENV: 'production' }
    });
    
    // Verify backend build
    const serverJs = path.join(process.cwd(), 'dist', 'index.js');
    if (!fs.existsSync(serverJs)) {
      throw new Error('Backend build failed - dist/index.js not found');
    }
    
    // Check file size to ensure it's not empty
    const stats = fs.statSync(serverJs);
    if (stats.size < 1000) {
      throw new Error('Backend build failed - dist/index.js is too small');
    }
    
    log('✅ Backend build completed successfully');
    return true;
  } catch (err) {
    error(`Backend build failed: ${err.message}`);
    throw err;
  }
}

async function verifyBuild() {
  log('🔍 Verifying build output...');
  
  const checks = [
    { path: 'dist/index.js', desc: 'Server bundle' },
    { path: 'dist/public/index.html', desc: 'Client HTML' },
    { path: 'dist/public/assets', desc: 'Client assets' }
  ];
  
  for (const check of checks) {
    const fullPath = path.join(process.cwd(), check.path);
    if (fs.existsSync(fullPath)) {
      const stats = fs.statSync(fullPath);
      if (stats.isDirectory()) {
        const files = fs.readdirSync(fullPath);
        log(`✅ ${check.desc}: ${check.path} (${files.length} files)`);
      } else {
        log(`✅ ${check.desc}: ${check.path} (${Math.round(stats.size/1024)}KB)`);
      }
    } else {
      error(`❌ Missing ${check.desc}: ${check.path}`);
      throw new Error(`Build verification failed: ${check.path} not found`);
    }
  }
  
  log('✅ Build verification passed');
}

async function main() {
  log('🚀 Starting robust build process...');
  
  try {
    // Clean previous build
    const distPath = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      log('🧹 Cleaning previous build...');
      fs.rmSync(distPath, { recursive: true, force: true });
    }
    
    // Build frontend
    await buildFrontend();
    
    // Build backend
    await buildBackend();
    
    // Verify build
    await verifyBuild();
    
    log('🎉 Build completed successfully!');
    log('✅ Application is ready for production deployment');
    
  } catch (err) {
    error(`❌ Build process failed: ${err.message}`);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}