/**
 * NextAuth Diagnostics Utility
 * Helps diagnose common NextAuth configuration issues
 */

export function diagnoseNextAuthConfig() {
  const issues: string[] = [];
  const warnings: string[] = [];
  const suggestions: string[] = [];

  // Check NEXTAUTH_URL
  const nextAuthUrl = process.env.NEXTAUTH_URL;
  if (!nextAuthUrl) {
    issues.push('NEXTAUTH_URL is not set');
  } else {
    try {
      const url = new URL(nextAuthUrl);
      if (!['http:', 'https:'].includes(url.protocol)) {
        issues.push('NEXTAUTH_URL must use http or https protocol');
      }
      if (!url.hostname) {
        issues.push('NEXTAUTH_URL must have a valid hostname');
      }
      if (url.hostname === 'localhost' && url.port !== '3000') {
        warnings.push('NEXTAUTH_URL uses localhost with non-standard port');
      }
    } catch (error) {
      issues.push(`NEXTAUTH_URL is invalid: ${error instanceof Error ? error.message : 'Invalid format'}`);
    }
  }

  // Check NEXTAUTH_SECRET
  const nextAuthSecret = process.env.NEXTAUTH_SECRET;
  if (!nextAuthSecret) {
    issues.push('NEXTAUTH_SECRET is not set');
  } else {
    if (nextAuthSecret.length < 32) {
      issues.push('NEXTAUTH_SECRET should be at least 32 characters long');
    }
    if (nextAuthSecret === 'your-secret-key-here' || nextAuthSecret === 'development-secret') {
      issues.push('NEXTAUTH_SECRET is using a default/placeholder value');
    }
  }

  // Check NEXT_PUBLIC_APP_URL
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!appUrl) {
    warnings.push('NEXT_PUBLIC_APP_URL is not set');
  } else if (nextAuthUrl && appUrl !== nextAuthUrl) {
    warnings.push('NEXT_PUBLIC_APP_URL and NEXTAUTH_URL should match');
  }

  // Check OAuth configuration
  const hasGoogleId = !!process.env.GOOGLE_CLIENT_ID;
  const hasGoogleSecret = !!process.env.GOOGLE_CLIENT_SECRET;
  if (hasGoogleId !== hasGoogleSecret) {
    issues.push('Google OAuth requires both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET');
  }

  // Environment-specific checks
  const isDevelopment = process.env.NODE_ENV === 'development';
  const isProduction = process.env.NODE_ENV === 'production';

  if (isDevelopment) {
    if (nextAuthUrl && !nextAuthUrl.includes('localhost') && !nextAuthUrl.includes('127.0.0.1')) {
      warnings.push('In development, NEXTAUTH_URL should typically use localhost');
    }
  }

  if (isProduction) {
    if (nextAuthUrl && (nextAuthUrl.includes('localhost') || nextAuthUrl.includes('127.0.0.1'))) {
      issues.push('In production, NEXTAUTH_URL should not use localhost');
    }
    if (process.env.ADMIN_SECRET) {
      warnings.push('ADMIN_SECRET should not be used in production');
    }
  }

  // Generate suggestions
  if (issues.length > 0) {
    suggestions.push('Fix the critical issues above before proceeding');
  }

  if (nextAuthUrl && nextAuthUrl.includes('localhost:3000')) {
    suggestions.push('For development, ensure your app is running on http://localhost:3000');
  }

  if (isDevelopment && !hasGoogleId) {
    suggestions.push('Consider setting up Google OAuth for easier development testing');
  }

  return {
    issues,
    warnings,
    suggestions,
    isHealthy: issues.length === 0,
    summary: {
      totalIssues: issues.length,
      totalWarnings: warnings.length,
      totalSuggestions: suggestions.length
    }
  };
}

export function printNextAuthDiagnostics() {
  const diagnostics = diagnoseNextAuthConfig();
  
  console.log('\n🔍 NextAuth Configuration Diagnostics');
  console.log('=====================================');
  
  if (diagnostics.issues.length > 0) {
    console.log('\n❌ Critical Issues:');
    diagnostics.issues.forEach((issue, index) => {
      console.log(`  ${index + 1}. ${issue}`);
    });
  }
  
  if (diagnostics.warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    diagnostics.warnings.forEach((warning, index) => {
      console.log(`  ${index + 1}. ${warning}`);
    });
  }
  
  if (diagnostics.suggestions.length > 0) {
    console.log('\n💡 Suggestions:');
    diagnostics.suggestions.forEach((suggestion, index) => {
      console.log(`  ${index + 1}. ${suggestion}`);
    });
  }
  
  console.log(`\n📊 Summary: ${diagnostics.summary.totalIssues} issues, ${diagnostics.summary.totalWarnings} warnings, ${diagnostics.summary.totalSuggestions} suggestions`);
  
  if (diagnostics.isHealthy) {
    console.log('✅ NextAuth configuration appears to be healthy!');
  } else {
    console.log('❌ NextAuth configuration has issues that need to be resolved.');
  }
  
  console.log('=====================================\n');
  
  return diagnostics;
}
