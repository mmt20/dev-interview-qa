import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  buildCspHeader,
  classifyRouteForCsp,
  type CspHashManifest,
} from '@/lib/csp/classify-route';

interface LoadedManifest {
  routeMap: Map<string, string[]>;
  notFound: CspHashManifest['notFound'];
}

let cachedManifest: LoadedManifest | null | undefined;

function loadManifestOnce(): LoadedManifest | null {
  if (cachedManifest !== undefined) {
    return cachedManifest;
  }

  try {
    const nextDir = path.join(process.cwd(), '.next');
    const buildIdPath = path.join(nextDir, 'BUILD_ID');
    const manifestPath = path.join(nextDir, 'csp-hashes.json');

    const currentBuildId = fs.readFileSync(buildIdPath, 'utf8').trim();
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as CspHashManifest;

    if (!manifest.buildId || manifest.buildId !== currentBuildId) {
      console.error(
        `[csp-proxy] Manifest buildId mismatch (expected ${currentBuildId}, got ${manifest.buildId}). Failing closed.`,
      );
      cachedManifest = null;
      return null;
    }

    const routeMap = new Map<string, string[]>(Object.entries(manifest.routes));
    if (routeMap.size === 0) {
      console.error('[csp-proxy] Manifest contains zero routes. Failing closed.');
      cachedManifest = null;
      return null;
    }

    cachedManifest = { routeMap, notFound: manifest.notFound };
    return cachedManifest;
  } catch (error) {
    console.error('[csp-proxy] Failed to read .next/csp-hashes.json. Failing closed.', error);
    cachedManifest = null;
    return null;
  }
}

export function proxy(request: NextRequest) {
  const response = NextResponse.next();

  // Only attach page inline-script CSP hashes to GET/HEAD requests.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return response;
  }

  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) {
    response.headers.set('Content-Security-Policy', buildCspHeader([], true));
    return response;
  }

  const loaded = loadManifestOnce();
  if (!loaded) {
    // Fail closed: never weaken to 'unsafe-inline'.
    response.headers.set('Content-Security-Policy', buildCspHeader([], false));
    return response;
  }

  const classified = classifyRouteForCsp(
    request.nextUrl.pathname,
    loaded.routeMap,
    loaded.notFound,
  );
  response.headers.set('Content-Security-Policy', buildCspHeader(classified.hashes, false));
  return response;
}

export const config = {
  matcher: [
    {
      source:
        '/((?!api|_next/static|_next/image|scripts|fonts|search|md|favicon\\.ico|icon\\.svg|apple-icon(?:\\.png)?|robots\\.txt|sitemap\\.xml|[^/]+/[^/]+/[^/]+/[^/]+/opengraph-image).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
