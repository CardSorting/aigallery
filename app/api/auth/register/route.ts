import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@shared/schema';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { validatePassword } from '@/lib/password-validation';
import { registrationRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { sanitizeInput, validateEmail, validateUsername } from '@/lib/input-sanitizer';
import { auditLogger } from '@/lib/audit-logger';

export async function POST(request: NextRequest) {
  const ip = getClientIdentifier(request);
  const userAgent = request.headers.get('user-agent') || 'unknown';

  try {
    // Rate limiting
    const rateLimitResult = registrationRateLimit(request);
    if (!rateLimitResult.success) {
      auditLogger.logRateLimitViolation(ip, userAgent, '/api/auth/register');
      return NextResponse.json(
        { error: rateLimitResult.message },
        { status: 429 }
      );
    }

    const { username, email, password, name } = await request.json();

    // Validate required fields
    if (!username || !email || !password || !name) {
      auditLogger.logSecurityViolation('missing_required_fields', { username, email }, ip, userAgent);
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedUsername = sanitizeInput(username);
    const sanitizedEmail = sanitizeInput(email);
    const sanitizedName = sanitizeInput(name);

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { error: 'Password does not meet requirements', details: passwordValidation.errors },
        { status: 400 }
      );
    }

    // Validate email format
    if (!validateEmail(sanitizedEmail)) {
      auditLogger.logSecurityViolation('invalid_email_format', { email: sanitizedEmail }, ip, userAgent);
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate username format
    if (!validateUsername(sanitizedUsername)) {
      auditLogger.logSecurityViolation('invalid_username_format', { username: sanitizedUsername }, ip, userAgent);
      return NextResponse.json(
        { error: 'Username must be 3-20 characters and contain only letters, numbers, and underscores' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await db.select().from(users).where(eq(users.email, sanitizedEmail)).limit(1);
    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Check if username is taken
    const existingUsername = await db.select().from(users).where(eq(users.username, sanitizedUsername)).limit(1);
    if (existingUsername.length > 0) {
      return NextResponse.json(
        { error: 'Username is already taken' },
        { status: 400 }
      );
    }

    // Hash password with strong cost factor
    const hashedPassword = await bcrypt.hash(password, 14);

    // Create user
    const newUser = await db.insert(users).values({
      username: sanitizedUsername,
      email: sanitizedEmail,
      password: hashedPassword,
      name: sanitizedName,
      avatar: null,
      joinDate: new Date(),
      isAdmin: false,
    }).returning();

    // Log successful registration
    auditLogger.log({
      userId: newUser[0].id,
      action: 'user_registration',
      ipAddress: ip,
      userAgent,
      success: true,
    });

    return NextResponse.json({
      message: 'User created successfully',
      user: {
        id: newUser[0].id,
        username: newUser[0].username,
        email: newUser[0].email,
        name: newUser[0].name,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    auditLogger.log({
      action: 'registration_error',
      ipAddress: ip,
      userAgent,
      success: false,
      details: { error: error instanceof Error ? error.message : 'Unknown error' },
    });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
