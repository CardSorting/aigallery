interface RequiredEnvVars {
  DATABASE_URL: string;
  NEXTAUTH_SECRET: string;
  NEXTAUTH_URL: string;
}

interface OptionalEnvVars {
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  ADMIN_SECRET?: string;
}

type EnvVars = RequiredEnvVars & OptionalEnvVars;

export function validateEnvironmentVariables(): EnvVars {
  const errors: string[] = [];
  
  // Check if we have either DATABASE_URL or individual DB variables
  const hasDatabaseUrl = !!process.env.DATABASE_URL;
  const hasIndividualDbVars = !!(process.env.DB_USER || process.env.DB_HOST || process.env.DB_NAME);
  
  if (!hasDatabaseUrl && !hasIndividualDbVars) {
    errors.push('Missing database configuration: Either DATABASE_URL or DB_* variables must be set');
  }
  
  // Required environment variables
  const requiredVars: Array<keyof RequiredEnvVars> = [
    'NEXTAUTH_SECRET', 
    'NEXTAUTH_URL'
  ];
  
  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      errors.push(`Missing required environment variable: ${varName}`);
    }
  }
  
  // Validate NEXTAUTH_SECRET strength
  if (process.env.NEXTAUTH_SECRET) {
    const secret = process.env.NEXTAUTH_SECRET;
    if (secret.length < 32) {
      errors.push('NEXTAUTH_SECRET must be at least 32 characters long');
    }
    if (secret === 'your-secret-key-here' || secret === 'development-secret') {
      errors.push('NEXTAUTH_SECRET must not use the default placeholder value');
    }
  }
  
  // Validate URL format
  if (process.env.NEXTAUTH_URL) {
    try {
      const url = new URL(process.env.NEXTAUTH_URL);
      // Ensure it's http or https
      if (!['http:', 'https:'].includes(url.protocol)) {
        errors.push('NEXTAUTH_URL must use http or https protocol');
      }
      // Ensure it has a valid hostname
      if (!url.hostname || url.hostname === '') {
        errors.push('NEXTAUTH_URL must have a valid hostname');
      }
    } catch (error) {
      errors.push(`NEXTAUTH_URL must be a valid URL: ${error instanceof Error ? error.message : 'Invalid format'}`);
    }
  }
  
  // Validate OAuth configuration - both or neither
  const hasGoogleId = !!process.env.GOOGLE_CLIENT_ID;
  const hasGoogleSecret = !!process.env.GOOGLE_CLIENT_SECRET;
  
  if (hasGoogleId !== hasGoogleSecret) {
    errors.push('Google OAuth requires both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to be set');
  }
  
  // Warn about ADMIN_SECRET in production
  if (process.env.NODE_ENV === 'production' && process.env.ADMIN_SECRET) {
    console.warn('⚠️  WARNING: ADMIN_SECRET should not be used in production. Use proper session-based admin authentication instead.');
  }
  
  if (errors.length > 0) {
    const errorMessage = [
      '❌ Environment Variable Validation Failed:',
      '',
      ...errors.map(err => `  • ${err}`),
      '',
      '💡 Please check your .env file and ensure all required variables are set.',
      '   You can use .env.example as a reference.'
    ].join('\n');
    
    throw new Error(errorMessage);
  }
  
  return {
    DATABASE_URL: process.env.DATABASE_URL || '',
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET!,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL!,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    ADMIN_SECRET: process.env.ADMIN_SECRET,
  };
}

export function getEnvironmentInfo() {
  const env = process.env.NODE_ENV || 'development';
  const isDevelopment = env === 'development';
  const isProduction = env === 'production';
  
  return {
    nodeEnv: env,
    isDevelopment,
    isProduction,
    hasGoogleOAuth: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    databaseConfigured: !!process.env.DATABASE_URL,
    authConfigured: !!process.env.NEXTAUTH_SECRET,
  };
}