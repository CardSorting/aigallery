import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

// GET /api/users/[userId]/downloads - Get user's download history
export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId } = params;
    
    // Try to get user by ID first, then by username
    let user = await storage.getUser(userId);
    if (!user) {
      user = await storage.getUserByUsername(userId);
    }
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    const downloads = await storage.getUserDownloads(user.id);
    
    // Get model details for each download
    const downloadsWithModels = await Promise.all(
      downloads.map(async (download) => {
        const model = await storage.getModel(download.modelId);
        return {
          id: download.id,
          modelId: download.modelId,
          downloadedAt: download.downloadedAt,
          title: model?.title || 'Unknown Model',
          fileSize: model?.fileSize || 'Unknown Size',
          category: model?.category || 'Unknown',
          imageUrl: model?.imageUrl || ''
        };
      })
    );
    
    return NextResponse.json(downloadsWithModels);
  } catch (error) {
    console.error('Error fetching user downloads:', error);
    return NextResponse.json(
      { error: 'Failed to fetch downloads' },
      { status: 500 }
    );
  }
}

// POST /api/users/[userId]/downloads - Track a download
export async function POST(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId } = params;
    const { modelId } = await request.json();
    
    if (!modelId) {
      return NextResponse.json(
        { error: 'Model ID is required' },
        { status: 400 }
      );
    }

    const download = await storage.addDownload(userId, modelId);
    return NextResponse.json(download, { status: 201 });
  } catch (error) {
    console.error('Error tracking download:', error);
    return NextResponse.json(
      { error: 'Failed to track download' },
      { status: 500 }
    );
  }
}
