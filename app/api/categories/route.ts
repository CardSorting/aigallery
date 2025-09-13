import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

// GET /api/categories - Get all categories with counts
export async function GET() {
  try {
    const models = await storage.getModels();
    const categoryMap = new Map<string, number>();
    
    models.forEach(model => {
      const count = categoryMap.get(model.category) || 0;
      categoryMap.set(model.category, count + 1);
    });
    
    const categories = Array.from(categoryMap.entries()).map(([name, count]) => ({
      id: name.toLowerCase(),
      name: name.charAt(0).toUpperCase() + name.slice(1),
      count
    }));
    
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}
