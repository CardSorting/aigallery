import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { storage } from '@/lib/storage';
import { getUserByIdOrUsername } from '@/lib/user-utils';

// GET /api/users/[userId] - Get user profile
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { userId } = await params;
    
    // Users can only access their own profile unless they're admin
    if (userId !== session.user.id && !session.user.isAdmin) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }
    
    const user = await getUserByIdOrUsername(userId);
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    // Get user's download count and favorites count
    const downloads = await storage.getUserDownloads(user.id);
    const favorites = await storage.getUserFavorites(user.id);
    
    // Return user profile with additional stats
    const userProfile = {
      ...user,
      totalDownloads: downloads.length,
      favoriteModels: favorites.length,
      joinDate: user.joinDate.toISOString().split('T')[0] // Format date
    };
    
    return NextResponse.json(userProfile);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}
