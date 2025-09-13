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

// GET /api/models/[id] - Get individual model details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const model = await storage.getModel(id);
    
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
    const authError = requireAdmin(request);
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
    const authError = requireAdmin(request);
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
