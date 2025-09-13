import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

// POST /api/models/[id]/download - Track model download
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const userId = body.userId || 'anonymous';
    
    const model = await storage.getModel(id);
    if (!model) {
      return NextResponse.json(
        { error: 'Model not found' },
        { status: 404 }
      );
    }

    if (userId !== 'anonymous') {
      await storage.addDownload(userId, id);
    } else {
      await storage.incrementDownloads(id);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error tracking download:', error);
    return NextResponse.json(
      { error: 'Failed to track download' },
      { status: 500 }
    );
  }
}
