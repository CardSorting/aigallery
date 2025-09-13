import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

// GET /api/users/[userId] - Get user profile
export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId } = params;
    const user = await storage.getUser(userId);
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    // Get user's download count and favorites count
    const downloads = await storage.getUserDownloads(userId);
    const favorites = await storage.getUserFavorites(userId);
    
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
