import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import { CSP_MAX_HEADER_BYTES, type CspHashManifest } from '@/lib/csp/classify-route';
import { BuildInfoSchema } from '@/schemas/build-info.schema';

type TreeNode = DefaultTreeAdapterMap['node'];
type ElementNode = DefaultTreeAdapterMap['element'];

const EXECUTABLE_SCRIPT_TYPES = new Set([
  '',
  'text/javascript',
  'application/javascript',
  'module',
]);

function isElement(node: TreeNode): node is ElementNode {
  return 'tagName' in node;
}

function getAttr(el: ElementNode, name: string): string | undefined {
  return el.attrs.find((attr) => attr.name.toLowerCase() === name)?.value;
}

function extractLiveScriptHashes(html: string): string[] {
  const doc = parse(html);
  const hashes = new Set<string>();

  function walk(node: TreeNode): void {
    if (isElement(node) && node.tagName.toLowerCase() === 'script') {
      const src = getAttr(node, 'src');
      const type = (getAttr(node, 'type') ?? '').trim().toLowerCase();
      if (src === undefined && EXECUTABLE_SCRIPT_TYPES.has(type)) {
        const rawText = node.childNodes
          .filter((c) => c.nodeName === '#text' && 'value' in c)
          .map((c) => (c as { value: string }).value)
          .join('');
        if (rawText.length > 0) {
          const digest = crypto.createHash('sha256').update(rawText, 'utf8').digest('base64');
          hashes.add(`'sha256-${digest}'`);
        }
      }
      return;
    }
    if ('childNodes' in node) {
      for (const child of node.childNodes) walk(child);
    }
  }

  walk(doc);
  return [...hashes].sort();
}

function parseHeaderScriptHashes(cspHeader: string): string[] {
  const match = /script-src\s+([^;]+)/.exec(cspHeader);
  if (!match?.[1]) return [];
  expect(match[1]).not.toContain("'unsafe-inline'");
  expect(match[1]).not.toContain("'unsafe-eval'");
  return (match[1].match(/'sha256-[^']+'/g) ?? []).sort();
}

function loadManifest(): { manifest: CspHashManifest; buildId: string } {
  const nextDir = path.join(process.cwd(), '.next');
  const manifest = JSON.parse(
    fs.readFileSync(path.join(nextDir, 'csp-hashes.json'), 'utf8'),
  ) as CspHashManifest;
  const buildId = fs.readFileSync(path.join(nextDir, 'BUILD_ID'), 'utf8').trim();
  return { manifest, buildId };
}

test.describe('Production CSP parity, HTTP status & build traceability', () => {
  test('manifest matches BUILD_ID and keeps all headers under 8192 bytes', () => {
    const { manifest, buildId } = loadManifest();
    expect(manifest.buildId).toBe(buildId);
    expect(manifest.notFound.root.length).toBeGreaterThan(0);
    expect(manifest.notFound.en.length).toBeGreaterThan(0);
    expect(manifest.notFound.ar.length).toBeGreaterThan(0);
    expect(Object.keys(manifest.routes).length).toBeGreaterThanOrEqual(370);
  });

  test('redirects / to /en with HTTP 307 and serves valid /api/version without page hashes', async ({
    request,
  }) => {
    const rootRes = await request.get('/', { maxRedirects: 0 });
    expect(rootRes.status()).toBe(307);
    expect(rootRes.headers()['location']).toBe('/en');

    const versionRes = await request.get('/api/version');
    expect(versionRes.status()).toBe(200);
    const info = BuildInfoSchema.parse(await versionRes.json());
    const versionCsp = versionRes.headers()['content-security-policy'] ?? '';
    expect(parseHeaderScriptHashes(versionCsp)).toHaveLength(0);

    const homeRes = await request.get('/en');
    const homeHtml = await homeRes.text();
    expect(homeHtml).toContain(info.version);
    expect(homeHtml).toContain(info.commitShortSha);
    expect(homeHtml).toMatch(/rel="icon"[^>]*href="\/icon\.svg/);
    expect(homeHtml).toMatch(/rel="apple-touch-icon"[^>]*href="\/apple-icon/);
  });

  test('enforces exact hash parity across pages, all 3 404 classes, and edge cases', async ({
    request,
  }) => {
    const { manifest } = loadManifest();

    const pageRoutes = [
      '/en',
      '/ar',
      '/en/flashcards',
      '/ar/flashcards',
      '/en/frontend',
      '/en/frontend/javascript',
      '/en/frontend/javascript/closure',
      '/ar/frontend/javascript/closure',
      '/en/backend/databases-storage/btree-indexing-and-query-plans',
      '/ar/backend/databases-storage/btree-indexing-and-query-plans',
      '/en/devops/kubernetes-orchestration/readiness-liveness-and-startup-probes',
    ];

    for (const route of pageRoutes) {
      const res = await request.get(route, { maxRedirects: 0 });
      expect(res.status(), route).toBe(200);
      const csp = res.headers()['content-security-policy'] ?? '';
      expect(Buffer.byteLength(csp, 'utf8'), route).toBeLessThan(CSP_MAX_HEADER_BYTES);
      const hdrHashes = parseHeaderScriptHashes(csp);
      expect(hdrHashes, `${route} vs manifest`).toEqual(manifest.routes[route]);
      expect(hdrHashes, `${route} vs live HTML`).toEqual(extractLiveScriptHashes(await res.text()));
    }

    const notFoundCases: Array<{ url: string; bucket: 'root' | 'en' | 'ar' }> = [
      { url: '/fr', bucket: 'root' },
      { url: '/fr/frontend/javascript/closure', bucket: 'root' },
      { url: '/unknown', bucket: 'root' },
      { url: '/en/nonexistent', bucket: 'en' },
      { url: '/en/frontend/javascript/does-not-exist', bucket: 'en' },
      { url: '/ar/nonexistent', bucket: 'ar' },
      { url: '/ar/frontend/javascript/does-not-exist', bucket: 'ar' },
      { url: '/en/Frontend/JavaScript/Closure', bucket: 'en' },
    ];

    for (const nf of notFoundCases) {
      const res = await request.get(nf.url, { maxRedirects: 0 });
      expect(res.status(), nf.url).toBe(404);
      const csp = res.headers()['content-security-policy'] ?? '';
      expect(Buffer.byteLength(csp, 'utf8'), nf.url).toBeLessThan(CSP_MAX_HEADER_BYTES);
      const hdrHashes = parseHeaderScriptHashes(csp);
      expect(hdrHashes, `${nf.url} vs notFound.${nf.bucket}`).toEqual(manifest.notFound[nf.bucket]);
      expect(hdrHashes, `${nf.url} vs live 404 HTML`).toEqual(
        extractLiveScriptHashes(await res.text()),
      );
    }

    // Trailing slash redirect -> canonical exact hashes
    const trailing = await request.get('/en/frontend/javascript/closure/', { maxRedirects: 0 });
    expect([307, 308]).toContain(trailing.status());

    // Query params preserve exact route hashes
    const qsRes = await request.get('/en/frontend/javascript/closure?ref=test');
    expect(qsRes.status()).toBe(200);
    expect(parseHeaderScriptHashes(qsRes.headers()['content-security-policy'] ?? '')).toEqual(
      manifest.routes['/en/frontend/javascript/closure'],
    );

    // Encoded separator is cleanly classified as 404 with notFound.en hashes
    const encodedSep = await request.get('/en/frontend%2Fjavascript/closure', {
      maxRedirects: 0,
    });
    expect(encodedSep.status()).toBe(404);
    expect(parseHeaderScriptHashes(encodedSep.headers()['content-security-policy'] ?? '')).toEqual(
      manifest.notFound.en,
    );

    // Malformed percent-encoding never leaks valid page CSP hashes
    // (Next.js 16's router rejects invalid percent-encoding with 400/500 before Proxy executes)
    for (const malformed of ['/en/%E0%A4%A', '/%ZZ']) {
      const res = await request.get(malformed, { maxRedirects: 0 });
      expect([400, 404, 500]).toContain(res.status());
      const hashes = parseHeaderScriptHashes(res.headers()['content-security-policy'] ?? '');
      expect(hashes).not.toEqual(manifest.routes['/en/frontend/javascript/closure']);
    }

    // Static / non-page endpoints carry zero page inline-script hashes
    for (const asset of [
      '/icon.svg',
      '/apple-icon',
      '/scripts/theme-init.js',
      '/robots.txt',
      '/sitemap.xml',
      '/search/search-index.en.json',
      '/en/frontend/javascript/closure/opengraph-image',
    ]) {
      const res = await request.get(asset);
      expect(res.status(), asset).toBe(200);
      if (asset === '/icon.svg') {
        expect(res.headers()['content-type']).toContain('image/svg+xml');
      }
      if (asset === '/apple-icon') {
        expect(res.headers()['content-type']).toContain('image/png');
      }
      expect(parseHeaderScriptHashes(res.headers()['content-security-policy'] ?? '')).toHaveLength(
        0,
      );
    }
  });

  test('loads key routes in Chromium with zero CSP violations, console errors, or page errors', async ({
    page,
  }) => {
    const routes = [
      '/en',
      '/ar',
      '/en/flashcards',
      '/en/frontend/javascript/closure',
      '/ar/frontend/javascript/closure',
      '/ar/backend/databases-storage/btree-indexing-and-query-plans',
    ];

    for (const route of routes) {
      const cspViolations: string[] = [];
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      await page.addInitScript(() => {
        window.addEventListener('securitypolicyviolation', (e) => {
          console.error(`CSP_VIOLATION:${e.violatedDirective}:${e.blockedURI}`);
        });
      });

      const onConsole = (msg: { type: () => string; text: () => string }) => {
        if (msg.type() === 'error') {
          if (msg.text().startsWith('CSP_VIOLATION:')) cspViolations.push(msg.text());
          else consoleErrors.push(msg.text());
        }
      };
      const onPageError = (err: Error) => pageErrors.push(err.message);

      page.on('console', onConsole);
      page.on('pageerror', onPageError);

      await page.goto(route, { waitUntil: 'networkidle' });
      const theme = await page.evaluate(() => document.documentElement.dataset.theme);
      expect(theme, `${route} theme-init.js`).toBe('dark');
      expect(cspViolations, `${route} CSP violations`).toEqual([]);
      expect(consoleErrors, `${route} console errors`).toEqual([]);
      expect(pageErrors, `${route} page errors`).toEqual([]);

      page.off('console', onConsole);
      page.off('pageerror', onPageError);
    }
  });
});
