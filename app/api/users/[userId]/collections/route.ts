import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { getUserByIdOrUsername } from '@/lib/user-utils';

// GET /api/users/[userId]/collections - Get user's collections
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    
    const user = await getUserByIdOrUsername(userId);
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    const collections = await storage.getUserCollections(user.id);
    
    // Get model count for each collection
    const collectionsWithCounts = await Promise.all(
      collections.map(async (collection) => {
        const models = await storage.getCollectionModels(collection.id);
        return {
          ...collection,
          modelCount: models.length,
          coverImage: models[0]?.imageUrl || "/attached_assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png",
          tags: models.length > 0 ? models[0].tags.slice(0, 3) : [],
          followers: Math.floor(Math.random() * 50) // Mock followers for now
        };
      })
    );
    
    return NextResponse.json(collectionsWithCounts);
  } catch (error) {
    console.error('Error fetching user collections:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collections' },
      { status: 500 }
    );
  }
}
