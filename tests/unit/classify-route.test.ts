import { describe, expect, it } from 'vitest';
import {
  buildCspHeader,
  classifyRouteForCsp,
  type CspNotFoundHashes,
} from '@/lib/csp/classify-route';

const routes = new Map<string, string[]>([
  ['/en', ["'sha256-en-home'"]],
  ['/ar', ["'sha256-ar-home'"]],
  ['/en/frontend/javascript/closure', ["'sha256-en-closure'"]],
]);

const notFound: CspNotFoundHashes = {
  root: ["'sha256-root-404'"],
  en: ["'sha256-en-404'"],
  ar: ["'sha256-ar-404'"],
};

describe('classifyRouteForCsp', () => {
  it('matches canonical exact routes', () => {
    expect(classifyRouteForCsp('/en', routes, notFound)).toEqual({
      kind: 'route',
      hashes: ["'sha256-en-home'"],
    });
    expect(classifyRouteForCsp('/en/frontend/javascript/closure', routes, notFound)).toEqual({
      kind: 'route',
      hashes: ["'sha256-en-closure'"],
    });
  });

  it('normalizes a single trailing slash for lookup', () => {
    expect(classifyRouteForCsp('/en/frontend/javascript/closure/', routes, notFound)).toEqual({
      kind: 'route',
      hashes: ["'sha256-en-closure'"],
    });
  });

  it('classifies unknown paths into the matching locale 404 bucket', () => {
    expect(classifyRouteForCsp('/en/nonexistent', routes, notFound)).toEqual({
      kind: 'notFound-en',
      hashes: notFound.en,
    });
    expect(classifyRouteForCsp('/ar/nonexistent', routes, notFound)).toEqual({
      kind: 'notFound-ar',
      hashes: notFound.ar,
    });
    expect(classifyRouteForCsp('/fr/frontend/javascript/closure', routes, notFound)).toEqual({
      kind: 'notFound-root',
      hashes: notFound.root,
    });
  });

  it('enforces case-sensitive route matching', () => {
    expect(classifyRouteForCsp('/en/Frontend/JavaScript/Closure', routes, notFound)).toEqual({
      kind: 'notFound-en',
      hashes: notFound.en,
    });
  });

  it('never matches routes with encoded slashes, double slashes, or traversal', () => {
    expect(classifyRouteForCsp('/en/frontend%2Fjavascript/closure', routes, notFound)).toEqual({
      kind: 'notFound-en',
      hashes: notFound.en,
    });
    expect(classifyRouteForCsp('/en//frontend/javascript/closure', routes, notFound)).toEqual({
      kind: 'notFound-en',
      hashes: notFound.en,
    });
    expect(classifyRouteForCsp('/en/../ar', routes, notFound)).toEqual({
      kind: 'notFound-en',
      hashes: notFound.en,
    });
  });

  it('handles malformed percent-encoding without throwing', () => {
    expect(classifyRouteForCsp('/en/%E0%A4%A', routes, notFound)).toEqual({
      kind: 'notFound-en',
      hashes: notFound.en,
    });
    expect(classifyRouteForCsp('/%ZZ', routes, notFound)).toEqual({
      kind: 'notFound-root',
      hashes: notFound.root,
    });
  });
});

describe('buildCspHeader', () => {
  it('omits unsafe-inline and unsafe-eval in production script-src and keeps style-src-elem strict', () => {
    const header = buildCspHeader(["'sha256-abc'"], false);
    const directives = header.split('; ');
    const scriptSrc = directives.find((d) => d.startsWith('script-src '));
    const styleSrcElem = directives.find((d) => d.startsWith('style-src-elem '));
    expect(scriptSrc).toBe("script-src 'self' 'sha256-abc'");
    expect(scriptSrc).not.toContain("'unsafe-inline'");
    expect(scriptSrc).not.toContain("'unsafe-eval'");
    expect(styleSrcElem).toBe("style-src-elem 'self'");
  });

  it('permits unsafe-inline and unsafe-eval only in development for Next.js HMR/hydration', () => {
    const header = buildCspHeader([], true);
    const directives = header.split('; ');
    const scriptSrc = directives.find((d) => d.startsWith('script-src '));
    const styleSrcElem = directives.find((d) => d.startsWith('style-src-elem '));
    expect(scriptSrc).toContain("'unsafe-inline'");
    expect(scriptSrc).toContain("'unsafe-eval'");
    expect(styleSrcElem).toContain("'unsafe-inline'");
  });
});
