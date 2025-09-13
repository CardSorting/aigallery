import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { insertModelSchema } from '@shared/schema';

// Admin authentication helper
function requireAdmin(request: NextRequest) {
  const adminToken = request.headers.get('x-admin-token');
  const adminSecret = process.env.ADMIN_SECRET || 'admin123';
  
  if (!adminToken || adminToken !== adminSecret) {
    return NextResponse.json(
      { error: 'Authentication required', message: 'Invalid admin credentials' },
      { status: 401 }
    );
  }
  
  return null;
}

// GET /api/models - Browse models with search, filtering, and sorting
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const {
      search,
      category,
      categories,
      sortBy = 'popular',
      featured,
      limit = '50',
      offset = '0'
    } = Object.fromEntries(searchParams);

    const options = {
      search,
      category,
      categories: categories ? categories.split(',') : undefined,
      sortBy: sortBy as 'popular' | 'newest' | 'rating' | 'downloads',
      featured: featured === 'true',
      limit: parseInt(limit),
      offset: parseInt(offset)
    };

    const models = await storage.getModels(options);
    return NextResponse.json(models);
  } catch (error) {
    console.error('Error fetching models:', error);
    return NextResponse.json(
      { error: 'Failed to fetch models' },
      { status: 500 }
    );
  }
}

// POST /api/models - Create new model (admin only)
export async function POST(request: NextRequest) {
  try {
    const authError = requireAdmin(request);
    if (authError) return authError;

    const body = await request.json();
    const validation = insertModelSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid model data', details: validation.error.issues },
        { status: 400 }
      );
    }

    const model = await storage.createModel(validation.data);
    return NextResponse.json(model, { status: 201 });
  } catch (error) {
    console.error('Error creating model:', error);
    return NextResponse.json(
      { error: 'Failed to create model' },
      { status: 500 }
    );
  }
}
