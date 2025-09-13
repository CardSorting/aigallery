import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

// GET /api/stats - Get general statistics
export async function GET() {
  try {
    const stats = await storage.getModelStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
