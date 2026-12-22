import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { sanitizeSvg, SvgSanitizationError } from '@/lib/mdx/svg-sanitizer.core';

const FIXTURES_DIR = path.join(process.cwd(), 'tests', 'content', 'fixtures', 'malicious-svg');

const MANDATORY_FIXTURES = [
  'script-tag.svg',
  'inline-event-handler.svg',
  'foreign-object.svg',
  'external-image.svg',
  'external-use-href.svg',
  'javascript-uri.svg',
  'xml-stylesheet-pi.svg',
  'xxe-doctype-entity.svg',
  'style-tag-import.svg',
  'inline-style-url.svg',
  'animate-href-xss.svg',
  'disallowed-css-var.svg',
];

describe('svg-sanitizer', () => {
  it('contains all 12 mandatory malicious SVG fixtures', () => {
    const files = fs.readdirSync(FIXTURES_DIR).sort();
    expect(files).toEqual([...MANDATORY_FIXTURES].sort());
  });

  for (const fixture of MANDATORY_FIXTURES) {
    it(`rejects malicious fixture: ${fixture}`, () => {
      const raw = fs.readFileSync(path.join(FIXTURES_DIR, fixture), 'utf8');
      expect(() => sanitizeSvg(raw)).toThrow(SvgSanitizationError);
    });
  }

  it('accepts and canonically serializes a valid animated SVG using allowlisted tokens', () => {
    const valid = `
      <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Demo">
        <defs>
          <path id="flow-path" d="M20 50 H180" fill="none" stroke="var(--diagram-accent)" />
        </defs>
        <g data-steps="0 1" class="diagram-node tone-c1">
          <rect x="10" y="30" width="60" height="40" rx="8" fill="var(--diagram-c1)" />
          <text x="40" y="54" text-anchor="middle" fill="var(--diagram-ink)">Start</text>
        </g>
        <circle r="4" fill="var(--diagram-accent)">
          <animateMotion dur="1.4s" repeatCount="indefinite">
            <mpath href="#flow-path" />
          </animateMotion>
        </circle>
      </svg>
    `;
    const result = sanitizeSvg(valid);
    expect(result.animationCount).toBe(1);
    expect(result.ids).toEqual(['flow-path']);
    expect(result.sanitizedSvg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(result.sanitizedSvg).toContain('<mpath href="#flow-path"/>');
  });

  it('rejects more than 30 animation elements', () => {
    const anims = Array.from(
      { length: 31 },
      () => '<animate attributeName="opacity" from="0" to="1" dur="1s" />',
    ).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="0" y="0" width="10" height="10">${anims}</rect></svg>`;
    expect(() => sanitizeSvg(svg)).toThrow(/maximum of 30/i);
  });

  it('rejects out-of-range duration values', () => {
    const tooFast =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="0" y="0" width="10" height="10"><animate attributeName="opacity" dur="0.05s" /></rect></svg>';
    const tooSlow =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="0" y="0" width="10" height="10"><animate attributeName="opacity" dur="31s" /></rect></svg>';
    expect(() => sanitizeSvg(tooFast)).toThrow(/between 0.2s and 30s/i);
    expect(() => sanitizeSvg(tooSlow)).toThrow(/between 0.2s and 30s/i);
  });

  it('rejects broken local #id references on <mpath>', () => {
    const broken =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle r="3"><animateMotion dur="1s"><mpath href="#missing" /></animateMotion></circle></svg>';
    expect(() => sanitizeSvg(broken)).toThrow(/Broken local reference "#missing"/i);
  });

  it('rejects xlink:href attributes', () => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle r="3"><animateMotion dur="1s"><mpath xlink:href="#p" /></animateMotion></circle></svg>';
    expect(() => sanitizeSvg(svg)).toThrow(/Namespaced attribute/i);
  });
});
