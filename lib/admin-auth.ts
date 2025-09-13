import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function requireAdmin(request?: NextRequest) {
  const session = await auth();
  
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'Authentication required', code: 'AUTH_REQUIRED' },
      { status: 401 }
    );
  }
  
  if (!session.user.isAdmin) {
    return NextResponse.json(
      { error: 'Admin access required', code: 'ADMIN_REQUIRED' },
      { status: 403 }
    );
  }
  
  return null;
}

export async function isAdmin(): Promise<boolean> {
  const session = await auth();
  return !!(session?.user?.isAdmin);
}

export async function requireAdminSession() {
  const session = await auth();
  
  if (!session?.user?.id) {
    throw new Error('Authentication required');
  }
  
  if (!session.user.isAdmin) {
    throw new Error('Admin access required');
  }
  
  return session;
}