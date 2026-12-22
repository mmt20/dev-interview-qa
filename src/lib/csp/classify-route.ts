export interface CspNotFoundHashes {
  root: string[];
  en: string[];
  ar: string[];
}

export interface CspHashManifest {
  buildId: string;
  generatedAt: string;
  routes: Record<string, string[]>;
  notFound: CspNotFoundHashes;
}

export interface ClassifiedCspResult {
  kind: 'route' | 'notFound-en' | 'notFound-ar' | 'notFound-root';
  hashes: string[];
}

export const CSP_MAX_HEADER_BYTES = 8192;
export const CSP_WARN_HEADER_BYTES = 4096;

const ANOMALY_PATTERN = /\/\/|%2f|%2F|\.\./;

function classifyPrefix(pathname: string, notFound: CspNotFoundHashes): ClassifiedCspResult {
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return { kind: 'notFound-en', hashes: notFound.en };
  }
  if (pathname === '/ar' || pathname.startsWith('/ar/')) {
    return { kind: 'notFound-ar', hashes: notFound.ar };
  }
  return { kind: 'notFound-root', hashes: notFound.root };
}

/**
 * Deterministic O(1) pre-render path classifier for strict hash-based CSP.
 * Proxy runs BEFORE rendering and cannot inspect final HTTP status codes.
 */
export function classifyRouteForCsp(
  rawPathname: string,
  routeMap: ReadonlyMap<string, string[]>,
  notFound: CspNotFoundHashes,
): ClassifiedCspResult {
  const hasAnomaly = ANOMALY_PATTERN.test(rawPathname);

  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(rawPathname);
  } catch {
    // Malformed percent-encoding: never throw 500, never match a valid page route.
    return classifyPrefix(rawPathname, notFound);
  }

  const normalizedPath =
    decodedPath.length > 1 && decodedPath.endsWith('/') ? decodedPath.slice(0, -1) : decodedPath;

  if (!hasAnomaly && !ANOMALY_PATTERN.test(normalizedPath)) {
    const exactHashes = routeMap.get(normalizedPath);
    if (exactHashes) {
      return { kind: 'route', hashes: exactHashes };
    }
  }

  if (normalizedPath.startsWith('/en/') || rawPathname.startsWith('/en/')) {
    return { kind: 'notFound-en', hashes: notFound.en };
  }
  if (normalizedPath.startsWith('/ar/') || rawPathname.startsWith('/ar/')) {
    return { kind: 'notFound-ar', hashes: notFound.ar };
  }
  return { kind: 'notFound-root', hashes: notFound.root };
}

export function buildCspHeader(scriptHashes: readonly string[], isDev: boolean): string {
  const scriptSrcParts = ["'self'", ...scriptHashes];
  if (isDev) {
    // Dev server emits dynamic inline RSC/HMR scripts and styles without a build hash manifest.
    scriptSrcParts.push("'unsafe-inline'", "'unsafe-eval'");
  }

  const styleSrcElem = isDev ? "style-src-elem 'self' 'unsafe-inline'" : "style-src-elem 'self'";

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrcParts.join(' ')}`,
    styleSrcElem,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (!isDev) {
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}
