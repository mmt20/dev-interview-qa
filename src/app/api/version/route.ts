import { NextResponse } from 'next/server';
import { getBuildInfo } from '@/lib/build-info';

export const dynamic = 'force-static';

export function GET() {
  const buildInfo = getBuildInfo();
  return NextResponse.json(buildInfo, {
    headers: {
      'Cache-Control': 'public, max-age=60, must-revalidate',
    },
  });
}
