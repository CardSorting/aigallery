#!/usr/bin/env tsx

// Load environment variables for testing
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });

import { validateEnvironmentVariables, getEnvironmentInfo } from '../lib/env-validation';
import { performStartupChecks } from '../lib/startup-check';

console.log('🧪 Testing Environment Configuration...\n');

try {
  // Test environment validation
  console.log('1️⃣ Testing environment variable validation...');
  const env = validateEnvironmentVariables();
  console.log('✅ Environment variables are valid\n');

  // Test environment info
  console.log('2️⃣ Testing environment info gathering...');
  const info = getEnvironmentInfo();
  console.log('Environment Info:', {
    nodeEnv: info.nodeEnv,
    isDevelopment: info.isDevelopment,
    isProduction: info.isProduction,
    hasGoogleOAuth: info.hasGoogleOAuth,
    databaseConfigured: info.databaseConfigured,
    authConfigured: info.authConfigured,
  });
  console.log('✅ Environment info gathered successfully\n');

  // Test startup checks
  console.log('3️⃣ Testing startup checks...');
  const startupPassed = performStartupChecks();
  
  if (startupPassed) {
    console.log('\n🎉 All environment tests passed!');
    console.log('\n📋 Configuration Summary:');
    console.log(`   🔹 Database: ${env.DATABASE_URL ? '✅ Configured' : '❌ Missing'}`);
    console.log(`   🔹 NextAuth URL: ${env.NEXTAUTH_URL}`);
    console.log(`   🔹 NextAuth Secret: ${env.NEXTAUTH_SECRET ? '✅ Set (' + env.NEXTAUTH_SECRET.length + ' chars)' : '❌ Missing'}`);
    console.log(`   🔹 Google OAuth: ${info.hasGoogleOAuth ? '✅ Enabled' : '⚠️  Disabled'}`);
    
    if (env.ADMIN_SECRET) {
      console.log(`   🔹 Admin Secret: ⚠️  Set (${info.isProduction ? 'REMOVE IN PRODUCTION!' : 'dev only'})`);
    } else {
      console.log(`   🔹 Admin Secret: ✅ Not set (secure)`);
    }
  } else {
    console.log('\n❌ Environment tests failed!');
    process.exit(1);
  }

} catch (error) {
  console.error('\n❌ Environment test failed:');
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}