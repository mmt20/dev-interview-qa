import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import {
  buildCspHeader,
  CSP_MAX_HEADER_BYTES,
  CSP_WARN_HEADER_BYTES,
  type CspHashManifest,
} from '../src/lib/csp/classify-route';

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

/**
 * Extracts exact verbatim UTF-8 SHA-256 hashes of executable inline <script> tags
 * using parse5 (spec-compliant HTML5 parser — never regex).
 */
export function extractInlineScriptHashes(html: string): string[] {
  const document = parse(html);
  const hashes = new Set<string>();

  function walk(node: TreeNode): void {
    if (isElement(node) && node.tagName.toLowerCase() === 'script') {
      const src = getAttr(node, 'src');
      const type = (getAttr(node, 'type') ?? '').trim().toLowerCase();

      if (src === undefined && EXECUTABLE_SCRIPT_TYPES.has(type)) {
        let rawText = '';
        for (const child of node.childNodes) {
          if (child.nodeName === '#text' && 'value' in child) {
            rawText += child.value;
          }
        }
        if (rawText.length > 0) {
          const digest = crypto.createHash('sha256').update(rawText, 'utf8').digest('base64');
          hashes.add(`'sha256-${digest}'`);
        }
      }
      return;
    }

    if ('childNodes' in node) {
      for (const child of node.childNodes) {
        walk(child);
      }
    }
  }

  walk(document);
  return [...hashes].sort();
}

function findHtmlFiles(dir: string, base = dir): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findHtmlFiles(full, base));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(path.relative(base, full).replace(/\\/g, '/'));
    }
  }
  return results;
}

function assertHeaderBudget(label: string, hashes: string[]): void {
  const header = buildCspHeader(hashes, false);
  const byteLength = Buffer.byteLength(header, 'utf8');
  if (byteLength >= CSP_MAX_HEADER_BYTES) {
    throw new Error(
      `[generate-csp-hashes] CSP header for "${label}" is ${byteLength} bytes (limit < ${CSP_MAX_HEADER_BYTES}).`,
    );
  }
  if (byteLength > CSP_WARN_HEADER_BYTES) {
    console.warn(
      `[generate-csp-hashes] WARNING: CSP header for "${label}" is ${byteLength} bytes (> ${CSP_WARN_HEADER_BYTES}).`,
    );
  }
}

function main() {
  const nextDir = path.join(process.cwd(), '.next');
  const appDir = path.join(nextDir, 'server', 'app');
  const buildIdPath = path.join(nextDir, 'BUILD_ID');

  if (!fs.existsSync(appDir) || !fs.existsSync(buildIdPath)) {
    throw new Error('[generate-csp-hashes] Missing .next/BUILD_ID or .next/server/app.');
  }

  const buildId = fs.readFileSync(buildIdPath, 'utf8').trim();
  const htmlFiles = findHtmlFiles(appDir);

  const routes: Record<string, string[]> = {};
  let rootNotFoundHashes: string[] | null = null;
  let enNotFoundHashes: string[] | null = null;
  let arNotFoundHashes: string[] | null = null;

  for (const relPath of htmlFiles) {
    const fullPath = path.join(appDir, relPath);
    const html = fs.readFileSync(fullPath, 'utf8');
    const hashes = extractInlineScriptHashes(html);

    if (relPath === '_not-found.html') {
      rootNotFoundHashes = hashes;
      continue;
    }
    if (relPath === 'en/_not-found.html') {
      enNotFoundHashes = hashes;
      continue;
    }
    if (relPath === 'ar/_not-found.html') {
      arNotFoundHashes = hashes;
      continue;
    }
    if (relPath.startsWith('_') || relPath.includes('/_')) {
      continue;
    }

    const withoutExt = relPath.replace(/\.html$/, '');
    const routePath = withoutExt === 'index' ? '/' : `/${withoutExt.replace(/\/index$/, '')}`;

    if (hashes.length === 0) {
      throw new Error(`[generate-csp-hashes] Route "${routePath}" produced zero inline hashes.`);
    }

    assertHeaderBudget(routePath, hashes);
    routes[routePath] = hashes;
  }

  if (!rootNotFoundHashes || rootNotFoundHashes.length === 0) {
    throw new Error(
      `[generate-csp-hashes] Could not extract root _not-found.html hashes. Found: ${htmlFiles.join(', ')}`,
    );
  }

  // In Next.js 16 with [locale] root layout, localized 404 boundaries may share
  // _not-found.html when no separate en/_not-found.html artifact is emitted.
  const finalEnNotFound = enNotFoundHashes ?? rootNotFoundHashes;
  const finalArNotFound = arNotFoundHashes ?? rootNotFoundHashes;

  assertHeaderBudget('notFound.root', rootNotFoundHashes);
  assertHeaderBudget('notFound.en', finalEnNotFound);
  assertHeaderBudget('notFound.ar', finalArNotFound);

  const sortedRoutes: Record<string, string[]> = {};
  for (const key of Object.keys(routes).sort()) {
    const value = routes[key];
    if (value) {
      sortedRoutes[key] = value;
    }
  }

  const manifest: CspHashManifest = {
    buildId,
    generatedAt: new Date().toISOString(),
    routes: sortedRoutes,
    notFound: {
      root: rootNotFoundHashes,
      en: finalEnNotFound,
      ar: finalArNotFound,
    },
  };

  const outPath = path.join(nextDir, 'csp-hashes.json');
  const tmpPath = `${outPath}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, outPath);

  // Copy into standalone output if enabled.
  const standaloneNextDir = path.join(nextDir, 'standalone', '.next');
  if (fs.existsSync(standaloneNextDir)) {
    fs.copyFileSync(outPath, path.join(standaloneNextDir, 'csp-hashes.json'));
    fs.copyFileSync(buildIdPath, path.join(standaloneNextDir, 'BUILD_ID'));
  }

  console.log(
    `[generate-csp-hashes] Wrote ${outPath} (${Object.keys(sortedRoutes).length} routes, buildId=${buildId}, en404=${enNotFoundHashes ? 'dedicated' : 'shared-root'}, ar404=${arNotFoundHashes ? 'dedicated' : 'shared-root'}).`,
  );
}

main();
