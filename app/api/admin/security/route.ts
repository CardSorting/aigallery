import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { threatMonitor } from '@/lib/threat-monitoring';
import { ddosProtection } from '@/lib/ddos-protection';
import { downloadProtection } from '@/lib/download-protection';
import { auditLogger } from '@/lib/audit-logger';

// GET /api/admin/security - Get security dashboard data
export async function GET(request: NextRequest) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const summary = threatMonitor.getThreatSummary();
    const activeThreats = threatMonitor.getActiveThreats();
    const recentSecurityEvents = auditLogger.getRecentSecurityEvents(50);

    return NextResponse.json({
      summary,
      activeThreats,
      recentSecurityEvents,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching security data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch security data' },
      { status: 500 }
    );
  }
}

// POST /api/admin/security/resolve - Resolve a security alert
export async function POST(request: NextRequest) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const { alertId, resolverInfo } = await request.json();

    if (!alertId || !resolverInfo) {
      return NextResponse.json(
        { error: 'Alert ID and resolver info are required' },
        { status: 400 }
      );
    }

    const resolved = threatMonitor.resolveAlert(alertId, resolverInfo);

    if (!resolved) {
      return NextResponse.json(
        { error: 'Alert not found or already resolved' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Alert resolved' });
  } catch (error) {
    console.error('Error resolving alert:', error);
    return NextResponse.json(
      { error: 'Failed to resolve alert' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/security/unblock - Unblock an IP address
export async function DELETE(request: NextRequest) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const { searchParams } = new URL(request.url);
    const ip = searchParams.get('ip');

    if (!ip) {
      return NextResponse.json(
        { error: 'IP address is required' },
        { status: 400 }
      );
    }

    const unblocked = ddosProtection.unblockIP(ip);

    if (!unblocked) {
      return NextResponse.json(
        { error: 'IP not found in blocked list' },
        { status: 404 }
      );
    }

    // Log the admin action
    auditLogger.logAdminAction(
      'system', // You should get this from the session
      'unblock_ip',
      ip,
      request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
      request.headers.get('user-agent') || 'unknown'
    );

    return NextResponse.json({
      success: true,
      message: `IP ${ip} has been unblocked`
    });
  } catch (error) {
    console.error('Error unblocking IP:', error);
    return NextResponse.json(
      { error: 'Failed to unblock IP' },
      { status: 500 }
    );
  }
}