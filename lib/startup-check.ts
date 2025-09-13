import { validateEnvironmentVariables, getEnvironmentInfo } from './env-validation';

export function performStartupChecks() {
  console.log('🔍 Performing startup environment checks...');
  
  try {
    // Validate environment variables
    const env = validateEnvironmentVariables();
    const info = getEnvironmentInfo();
    
    console.log('✅ Environment validation passed');
    console.log(`📍 Environment: ${info.nodeEnv}`);
    console.log(`🗄️  Database: ${info.databaseConfigured ? '✅ Configured' : '❌ Not configured'}`);
    console.log(`🔐 Authentication: ${info.authConfigured ? '✅ Configured' : '❌ Not configured'}`);
    console.log(`🌐 Google OAuth: ${info.hasGoogleOAuth ? '✅ Enabled' : '⚠️  Disabled'}`);
    
    if (info.isDevelopment && env.ADMIN_SECRET) {
      console.log('⚠️  Development mode: Legacy ADMIN_SECRET detected');
    }
    
    if (info.isProduction) {
      console.log('🚀 Production mode: Using secure session-based authentication');
      
      if (env.ADMIN_SECRET) {
        console.warn('⚠️  WARNING: ADMIN_SECRET is set in production - this should be removed!');
      }
      
      if (!info.hasGoogleOAuth) {
        console.log('ℹ️  Google OAuth is disabled - only email/password login available');
      }
    }
    
    return true;
  } catch (error) {
    console.error('❌ Startup checks failed:');
    console.error(error instanceof Error ? error.message : String(error));
    return false;
  }
}

export function createEnvironmentGuard() {
  return {
    requireProduction: () => {
      const info = getEnvironmentInfo();
      if (!info.isProduction) {
        throw new Error('This operation is only allowed in production environment');
      }
    },
    requireDevelopment: () => {
      const info = getEnvironmentInfo();
      if (!info.isDevelopment) {
        throw new Error('This operation is only allowed in development environment');
      }
    },
    isConfigured: (feature: 'database' | 'auth' | 'oauth') => {
      const info = getEnvironmentInfo();
      switch (feature) {
        case 'database':
          return info.databaseConfigured;
        case 'auth':
          return info.authConfigured;
        case 'oauth':
          return info.hasGoogleOAuth;
        default:
          return false;
      }
    }
  };
}