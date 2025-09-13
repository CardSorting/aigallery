# 🔒 Security-First Deployment Guide

This guide ensures your application is deployed securely with proper environment configuration.

## 🚨 Critical Security Requirements

### 1. Environment Variables Configuration

#### **Required Variables (All Environments)**
```bash
# Database Connection
DATABASE_URL="postgresql://username:password@host:5432/database"

# Application URL
NEXT_PUBLIC_APP_URL="https://yourdomain.com"  # Use your actual domain

# NextAuth Configuration
NEXTAUTH_URL="https://yourdomain.com"  # Must match your domain
NEXTAUTH_SECRET="your-secure-random-secret-here"  # See generation below
```

#### **Optional Variables**
```bash
# Google OAuth (both required if using)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### 2. Generate Secure NEXTAUTH_SECRET

**Method 1: Using OpenSSL**
```bash
openssl rand -base64 32
```

**Method 2: Using Node.js**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Method 3: Online Generator**
Visit: https://generate-secret.vercel.app/32

⚠️ **NEVER use default values like "your-secret-key-here" in production!**

### 3. Google OAuth Setup (Optional)

If you want to enable Google sign-in:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add your domain to authorized origins
6. Add your callback URL: `https://yourdomain.com/api/auth/callback/google`

## 🛡️ Production Security Checklist

### ✅ Environment Variables
- [ ] `DATABASE_URL` is set with production database
- [ ] `NEXTAUTH_SECRET` is a secure random string (32+ chars)
- [ ] `NEXTAUTH_URL` matches your production domain
- [ ] `NEXT_PUBLIC_APP_URL` matches your production domain
- [ ] `ADMIN_SECRET` is **NOT SET** (removed for security)

### ✅ Database Security
- [ ] Database uses SSL/TLS connection
- [ ] Database user has minimal required permissions
- [ ] Database is not publicly accessible
- [ ] Regular backups are configured

### ✅ Application Security
- [ ] HTTPS is enabled (SSL certificate)
- [ ] Security headers are configured
- [ ] Rate limiting is active
- [ ] Admin routes require proper authentication
- [ ] Password policy is enforced

### ✅ OAuth Configuration
- [ ] OAuth redirect URIs match production domain
- [ ] OAuth secrets are properly configured
- [ ] OAuth is optional (app works without it)

## 🚀 Deployment Steps

### Step 1: Environment Validation
The app will automatically validate environment variables on startup:

```bash
npm run build  # This will fail if required variables are missing
```

### Step 2: Database Setup
```bash
npm run db:push  # Apply database schema
npm run db:seed  # Optional: Add sample data
```

### Step 3: Production Build
```bash
npm run build
npm start
```

## 🔧 Common Issues & Solutions

### Issue: "NEXTAUTH_SECRET is missing"
**Solution:** Generate and set a secure secret:
```bash
export NEXTAUTH_SECRET=$(openssl rand -base64 32)
```

### Issue: "Google OAuth not working"
**Solution:** Ensure both variables are set:
```bash
export GOOGLE_CLIENT_ID="your-client-id"
export GOOGLE_CLIENT_SECRET="your-client-secret"
```

### Issue: "Admin routes not working"
**Solution:** Admin authentication is now session-based. Ensure:
1. User has `isAdmin: true` in database
2. User is logged in with valid session
3. No `ADMIN_SECRET` environment variable in production

## 📋 Environment File Examples

### Development (.env.local)
```bash
DATABASE_URL="postgresql://user:pass@localhost:5432/aigallery_dev"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dev-secret-at-least-32-characters-long"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Optional for testing OAuth
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Development only
ADMIN_SECRET="admin123"
```

### Production (.env)
```bash
DATABASE_URL="postgresql://user:pass@prod-host:5432/aigallery_prod"
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your-super-secure-production-secret-here"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"

# OAuth (if enabled)
GOOGLE_CLIENT_ID="your-production-google-client-id"
GOOGLE_CLIENT_SECRET="your-production-google-client-secret"

# DO NOT SET ADMIN_SECRET IN PRODUCTION
```

## 🔍 Security Monitoring

The application includes built-in security monitoring:

- **Rate limiting** on auth endpoints
- **Password strength validation**
- **Environment variable validation** on startup
- **Admin route protection**
- **Session security** with secure cookies

Monitor your logs for security warnings and alerts.

---

## 📞 Support

If you encounter security issues:
1. Check this guide first
2. Validate your environment variables
3. Review the application logs
4. Ensure you're following all security practices

**Remember: Security is not optional - it's essential!** 🔒