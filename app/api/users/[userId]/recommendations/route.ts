import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

// GET /api/users/[userId]/recommendations - Get smart recommendations for user
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    
    // Get user's favorites to generate recommendations
    const userFavorites = await storage.getUserFavorites(userId);
    const allModels = await storage.getModels();
    
    // Generate recommendations based on user preferences
    const recommendations: any[] = [];
    
    // Get models similar to user's favorites
    if (userFavorites.length > 0) {
      const favoriteCategories = [...new Set(userFavorites.map(fav => fav.category))];
      const favoriteTags = [...new Set(userFavorites.flatMap(fav => fav.tags))];
      
      // Find similar models
      const similarModels = allModels
        .filter(model => !userFavorites.some(fav => fav.id === model.id))
        .filter(model => 
          favoriteCategories.includes(model.category) || 
          model.tags.some(tag => favoriteTags.includes(tag))
        )
        .slice(0, 3);
      
      similarModels.forEach(model => {
        recommendations.push({
          id: `similar-${model.id}`,
          model,
          reason: `Similar to your favorite "${userFavorites[0]?.title}"`,
          confidence: Math.floor(Math.random() * 20) + 80,
          type: 'similar'
        });
      });
    }
    
    // Add trending models
    const trendingModels = allModels
      .filter(model => !userFavorites.some(fav => fav.id === model.id))
      .sort((a, b) => b.downloads - a.downloads)
      .slice(0, 2);
    
    trendingModels.forEach(model => {
      recommendations.push({
        id: `trending-${model.id}`,
        model,
        reason: `Trending in ${model.category} category`,
        confidence: Math.floor(Math.random() * 20) + 70,
        type: 'trending'
      });
    });
    
    // Add category-based recommendations
    const categoryModels = allModels
      .filter(model => !userFavorites.some(fav => fav.id === model.id))
      .filter(model => model.isFeatured)
      .slice(0, 2);
    
    categoryModels.forEach(model => {
      recommendations.push({
        id: `category-${model.id}`,
        model,
        reason: `Featured ${model.category} model`,
        confidence: Math.floor(Math.random() * 15) + 75,
        type: 'category'
      });
    });
    
    // Shuffle and limit recommendations
    const shuffled = recommendations.sort(() => Math.random() - 0.5).slice(0, 5);
    
    return NextResponse.json(shuffled);
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recommendations' },
      { status: 500 }
    );
  }
}
