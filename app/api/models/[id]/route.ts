import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { insertModelSchema } from '@shared/schema';
import { requireAdmin } from '@/lib/admin-auth';
import { rateLimit, getClientIdentifier } from '@/lib/rate-limit';

// GET /api/models/[id] - Get individual model details by ID or slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Try to get model by ID first (UUID format)
    let model = await storage.getModel(id);
    
    // If not found by ID, try by slug
    if (!model) {
      model = await storage.getModelBySlug(id);
    }
    
    if (!model) {
      return NextResponse.json(
        { error: 'Model not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(model);
  } catch (error) {
    console.error('Error fetching model:', error);
    return NextResponse.json(
      { error: 'Failed to fetch model' },
      { status: 500 }
    );
  }
}

// PUT /api/models/[id] - Update model (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Rate limiting
    const rateLimitResult = rateLimit(getClientIdentifier(request), {
      maxRequests: 5,
      windowMs: 60 * 1000, // 1 minute
      message: 'Too many model update attempts'
    });
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: rateLimitResult.message },
        { status: 429 }
      );
    }
    
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const { id } = await params;
    const body = await request.json();
    const validation = insertModelSchema.partial().safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid model data', details: validation.error.issues },
        { status: 400 }
      );
    }

    const model = await storage.updateModel(id, validation.data);
    if (!model) {
      return NextResponse.json(
        { error: 'Model not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(model);
  } catch (error) {
    console.error('Error updating model:', error);
    return NextResponse.json(
      { error: 'Failed to update model' },
      { status: 500 }
    );
  }
}

// DELETE /api/models/[id] - Delete model (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Rate limiting
    const rateLimitResult = rateLimit(getClientIdentifier(request), {
      maxRequests: 3,
      windowMs: 60 * 1000, // 1 minute
      message: 'Too many model deletion attempts'
    });
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: rateLimitResult.message },
        { status: 429 }
      );
    }
    
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const { id } = await params;
    const deleted = await storage.deleteModel(id);
    
    if (!deleted) {
      return NextResponse.json(
        { error: 'Model not found' },
        { status: 404 }
      );
    }
    
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting model:', error);
    return NextResponse.json(
      { error: 'Failed to delete model' },
      { status: 500 }
    );
  }
}
