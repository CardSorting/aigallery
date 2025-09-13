import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { downloadProtection } from '@/lib/download-protection';
import { ddosProtection } from '@/lib/ddos-protection';
import { auditLogger } from '@/lib/audit-logger';
import { auth } from '@/lib/auth';

// Helper function to parse file size strings like "2.1 GB" to bytes
function parseFileSize(fileSizeStr: string): number {
  const match = fileSizeStr.match(/^(\d+(?:\.\d+)?)\s*(KB|MB|GB|TB)$/i);
  if (!match) return 1024 * 1024 * 100; // Default 100MB
  
  const size = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  
  switch (unit) {
    case 'KB': return size * 1024;
    case 'MB': return size * 1024 * 1024;
    case 'GB': return size * 1024 * 1024 * 1024;
    case 'TB': return size * 1024 * 1024 * 1024 * 1024;
    default: return 1024 * 1024 * 100; // Default 100MB
  }
}

// POST /api/models/[id]/download - Track model download with protection
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';

  try {
    const { id } = await params;

    // Get the model first to check file size
    const model = await storage.getModel(id);
    if (!model) {
      auditLogger.logSecurityViolation('download_nonexistent_model', {
        modelId: id, ip, userAgent
      }, ip, userAgent);

      return NextResponse.json(
        { error: 'Model not found' },
        { status: 404 }
      );
    }

    // Get user session if available
    const session = await auth();
    const userId = session?.user?.id;

    // Estimate file size (you should get this from model metadata)
    const fileSizeStr = model.fileSize || '100MB';
    const estimatedFileSize = parseFileSize(fileSizeStr);

    // Check DDoS protection first
    const ddosCheck = ddosProtection.checkRequest(request, estimatedFileSize);
    if (!ddosCheck.allowed) {
      return NextResponse.json(
        {
          error: ddosCheck.reason,
          retryAfter: ddosCheck.retryAfter
        },
        {
          status: 429,
          headers: ddosCheck.retryAfter ? {
            'Retry-After': ddosCheck.retryAfter.toString()
          } : {}
        }
      );
    }

    // Check download-specific protection
    const downloadCheck = downloadProtection.checkDownload(
      request,
      id,
      estimatedFileSize,
      userId
    );

    if (!downloadCheck.allowed) {
      return NextResponse.json(
        {
          error: downloadCheck.reason,
          retryAfter: downloadCheck.retryAfter,
          riskScore: downloadCheck.riskScore
        },
        {
          status: 429,
          headers: downloadCheck.retryAfter ? {
            'Retry-After': downloadCheck.retryAfter.toString()
          } : {}
        }
      );
    }

    // Track the download
    if (userId) {
      await storage.addDownload(userId, id);
    } else {
      await storage.incrementDownloads(id);
    }

    // Mark download as completed
    downloadProtection.markDownloadCompleted(request, id, userId, true);

    // Log successful download
    auditLogger.log({
      userId,
      action: 'model_download',
      resource: 'model',
      resourceId: id,
      ipAddress: ip,
      userAgent,
      success: true,
      details: {
        modelName: model.title,
        fileSize: estimatedFileSize,
        riskScore: downloadCheck.riskScore,
      },
    });

    return NextResponse.json({
      success: true,
      downloadStats: downloadProtection.getSessionStats(request, userId)
    });

  } catch (error) {
    console.error('Error tracking download:', error);

    auditLogger.log({
      action: 'download_error',
      resource: 'model',
      resourceId: (await params).id,
      ipAddress: ip,
      userAgent,
      success: false,
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      },
    });

    return NextResponse.json(
      { error: 'Failed to track download' },
      { status: 500 }
    );
  }
}

// GET /api/models/[id]/download - Get download URL with protection
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';

  try {
    const { id } = await params;

    const model = await storage.getModel(id);
    if (!model) {
      return NextResponse.json(
        { error: 'Model not found' },
        { status: 404 }
      );
    }

    const session = await auth();
    const userId = session?.user?.id;

    const fileSizeStr = model.fileSize || '100MB';
    const estimatedFileSize = parseFileSize(fileSizeStr);

    // Check protections before providing download URL
    const ddosCheck = ddosProtection.checkRequest(request, 0);
    if (!ddosCheck.allowed) {
      return NextResponse.json(
        { error: ddosCheck.reason },
        { status: 429 }
      );
    }

    const downloadCheck = downloadProtection.checkDownload(
      request,
      id,
      estimatedFileSize,
      userId
    );

    if (!downloadCheck.allowed) {
      return NextResponse.json(
        {
          error: downloadCheck.reason,
          retryAfter: downloadCheck.retryAfter
        },
        { status: 429 }
      );
    }

    // Generate secure download URL (implement according to your storage system)
    const downloadUrl = `/downloads/${id}`;

    return NextResponse.json({
      downloadUrl,
      expiresIn: 300, // 5 minutes
      fileSize: estimatedFileSize,
      fileName: `${model.title}.safetensors`,
    });

  } catch (error) {
    console.error('Error getting download URL:', error);
    return NextResponse.json(
      { error: 'Failed to get download URL' },
      { status: 500 }
    );
  }
}
