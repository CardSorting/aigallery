#!/usr/bin/env tsx

/**
 * NextAuth Configuration Test Script
 * Run this script to test your NextAuth configuration
 * 
 * Usage: npx tsx scripts/test-nextauth.ts
 */

import { printNextAuthDiagnostics } from '../lib/nextauth-diagnostics';

console.log('🧪 Testing NextAuth Configuration...\n');

try {
  const diagnostics = printNextAuthDiagnostics();
  
  if (diagnostics.isHealthy) {
    console.log('🎉 NextAuth configuration test passed!');
    process.exit(0);
  } else {
    console.log('❌ NextAuth configuration test failed. Please fix the issues above.');
    process.exit(1);
  }
} catch (error) {
  console.error('💥 Error running NextAuth diagnostics:', error);
  process.exit(1);
}
