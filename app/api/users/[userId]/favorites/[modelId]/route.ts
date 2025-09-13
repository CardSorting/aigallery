import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

// DELETE /api/users/[userId]/favorites/[modelId] - Remove model from favorites
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string; modelId: string }> }
) {
  try {
    const { userId, modelId } = await params;
    const success = await storage.removeFavorite(userId, modelId);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Favorite not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing favorite:', error);
    return NextResponse.json(
      { error: 'Failed to remove favorite' },
      { status: 500 }
    );
  }
}
