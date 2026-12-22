import { XMLParser, XMLValidator } from 'fast-xml-parser';

export interface SanitizedSvgResult {
  sanitizedSvg: string;
  animationCount: number;
  ids: string[];
}

export class SvgSanitizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SvgSanitizationError';
  }
}

const MAX_ANIMATIONS = 30;
const MIN_DURATION_SECONDS = 0.2;
const MAX_DURATION_SECONDS = 30;

const ALLOWED_ELEMENTS = new Set([
  'svg',
  'g',
  'defs',
  'title',
  'desc',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'path',
  'text',
  'tspan',
  'marker',
  'linearGradient',
  'radialGradient',
  'stop',
  'animate',
  'animateTransform',
  'animateMotion',
  'mpath',
]);

const TEXT_ONLY_ELEMENTS = new Set(['title', 'desc']);
const GRADIENT_ELEMENTS = new Set(['linearGradient', 'radialGradient']);
const ANIMATION_ELEMENTS = new Set(['animate', 'animateTransform', 'animateMotion']);

const ALLOWED_CLASSES = new Set([
  'diagram-node',
  'diagram-arrow',
  'diagram-label',
  'diagram-muted',
  'diagram-mono',
  'tone-c1',
  'tone-c2',
  'tone-c3',
  'tone-c4',
]);

const GLOBAL_SAFE_ATTRS = new Set([
  'id',
  'class',
  'data-steps',
  'transform',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
]);

const ELEMENT_ATTRS = new Map<string, Set<string>>([
  ['svg', new Set(['viewBox', 'xmlns', 'role', 'aria-label'])],
  ['g', new Set()],
  ['defs', new Set()],
  ['title', new Set()],
  ['desc', new Set()],
  [
    'rect',
    new Set([
      'x',
      'y',
      'width',
      'height',
      'rx',
      'ry',
      'fill',
      'stroke',
      'stroke-width',
      'stroke-linecap',
      'stroke-linejoin',
      'stroke-dasharray',
      'stroke-dashoffset',
    ]),
  ],
  [
    'circle',
    new Set([
      'cx',
      'cy',
      'r',
      'fill',
      'stroke',
      'stroke-width',
      'stroke-dasharray',
      'stroke-dashoffset',
    ]),
  ],
  [
    'ellipse',
    new Set([
      'cx',
      'cy',
      'rx',
      'ry',
      'fill',
      'stroke',
      'stroke-width',
      'stroke-dasharray',
      'stroke-dashoffset',
    ]),
  ],
  [
    'line',
    new Set([
      'x1',
      'y1',
      'x2',
      'y2',
      'fill',
      'stroke',
      'stroke-width',
      'stroke-linecap',
      'stroke-dasharray',
      'stroke-dashoffset',
      'marker-start',
      'marker-end',
    ]),
  ],
  [
    'polyline',
    new Set([
      'points',
      'fill',
      'stroke',
      'stroke-width',
      'stroke-linecap',
      'stroke-linejoin',
      'stroke-dasharray',
      'stroke-dashoffset',
      'marker-start',
      'marker-end',
    ]),
  ],
  [
    'polygon',
    new Set([
      'points',
      'fill',
      'stroke',
      'stroke-width',
      'stroke-linecap',
      'stroke-linejoin',
      'stroke-dasharray',
      'stroke-dashoffset',
      'marker-start',
      'marker-end',
    ]),
  ],
  [
    'path',
    new Set([
      'd',
      'fill',
      'stroke',
      'stroke-width',
      'stroke-linecap',
      'stroke-linejoin',
      'stroke-dasharray',
      'stroke-dashoffset',
      'marker-start',
      'marker-end',
    ]),
  ],
  ['text', new Set(['x', 'y', 'dx', 'dy', 'text-anchor', 'dominant-baseline', 'fill'])],
  ['tspan', new Set(['x', 'y', 'dx', 'dy', 'text-anchor', 'dominant-baseline', 'fill'])],
  [
    'marker',
    new Set(['markerWidth', 'markerHeight', 'refX', 'refY', 'orient', 'viewBox', 'markerUnits']),
  ],
  ['linearGradient', new Set(['x1', 'y1', 'x2', 'y2', 'gradientUnits'])],
  ['radialGradient', new Set(['cx', 'cy', 'r', 'gradientUnits'])],
  ['stop', new Set(['offset', 'stop-color', 'stop-opacity'])],
  [
    'animate',
    new Set([
      'attributeName',
      'values',
      'from',
      'to',
      'by',
      'dur',
      'begin',
      'end',
      'repeatCount',
      'calcMode',
      'keyTimes',
      'keySplines',
    ]),
  ],
  [
    'animateTransform',
    new Set([
      'attributeName',
      'type',
      'values',
      'from',
      'to',
      'by',
      'dur',
      'begin',
      'end',
      'repeatCount',
      'calcMode',
      'keyTimes',
      'keySplines',
    ]),
  ],
  [
    'animateMotion',
    new Set([
      'path',
      'rotate',
      'dur',
      'begin',
      'end',
      'repeatCount',
      'calcMode',
      'keyTimes',
      'keySplines',
    ]),
  ],
  ['mpath', new Set(['href'])],
]);

const ALLOWED_ANIMATED_ATTRS = new Set([
  'opacity',
  'transform',
  'stroke-dashoffset',
  'r',
  'cx',
  'cy',
  'x',
  'y',
  'width',
  'height',
]);

const ID_RE = /^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/;
const DATA_STEPS_RE = /^\d+(?:\s+\d+)*$/;
const PATH_D_RE = /^[MLHVCSQTAZmlhvcsqtaz0-9.,\s-]+$/;
const POINTS_RE = /^[0-9.,\s-]+$/;
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const DIAGRAM_VAR_RE = /^var\(--diagram-(?:bg|surface|border|ink|muted|accent|c1|c2|c3|c4)\)$/;
const LOCAL_URL_RE = /^url\(#([a-zA-Z][a-zA-Z0-9_-]{0,63})\)$/;
const LOCAL_HASH_REF_RE = /^#([a-zA-Z][a-zA-Z0-9_-]{0,63})$/;
const DURATION_RE = /^(\d+(?:\.\d+)?)(ms|s)$/;
const TRANSFORM_FN_RE =
  /^(?:translate|scale|rotate|skewX|skewY|matrix)\(\s*[-+]?\d*\.?\d+(?:[\s,]+[-+]?\d*\.?\d+)*\s*\)$/;
const TRANSFORM_SPLIT_RE = /[a-zA-Z]+\([^)]*\)/g;
const NUMBER_RE = /^[-+]?(?:\d+\.?\d*|\.\d+)$/;
const PERCENT_OR_NUMBER_RE = /^[-+]?(?:\d+\.?\d*|\.\d+)%?$/;

interface SafeNode {
  tag: string;
  attrs: Record<string, string>;
  children: Array<SafeNode | string>;
}

interface RefCheck {
  kind: 'gradient' | 'marker' | 'path';
  id: string;
  context: string;
}

function fail(message: string): never {
  throw new SvgSanitizationError(message);
}

function escapeXmlText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function parseDurationSeconds(value: string, attrName: string): number {
  const match = DURATION_RE.exec(value);
  if (!match) {
    fail(`Invalid ${attrName} value "${value}". Expected numeric duration in ms or s.`);
  }
  const amount = Number(match[1]);
  const unit = match[2];
  if (!Number.isFinite(amount)) {
    fail(`Non-finite ${attrName} value "${value}".`);
  }
  return unit === 'ms' ? amount / 1000 : amount;
}

function validateViewBox(value: string): void {
  const parts = value.trim().split(/[\s,]+/);
  if (parts.length !== 4) {
    fail(`Invalid viewBox "${value}". Expected exactly 4 finite numbers.`);
  }
  const nums = parts.map(Number);
  const width = nums[2];
  const height = nums[3];
  if (nums.some((n) => !Number.isFinite(n)) || width === undefined || height === undefined) {
    fail(`Invalid viewBox "${value}". Contains non-finite value.`);
  }
  if (width <= 0 || height <= 0) {
    fail(`Invalid viewBox "${value}". Width and height must be positive.`);
  }
}

function validateTransform(value: string): void {
  const trimmed = value.trim();
  const matched = trimmed.match(TRANSFORM_SPLIT_RE);
  if (!matched) {
    fail(`Invalid transform "${value}".`);
  }
  const stripped = trimmed.replace(TRANSFORM_SPLIT_RE, '').trim();
  if (stripped.length > 0) {
    fail(`Disallowed syntax in transform "${value}".`);
  }
  for (const fn of matched) {
    if (!TRANSFORM_FN_RE.test(fn.trim())) {
      fail(`Disallowed transform function "${fn}".`);
    }
  }
}

function validateOpacity(value: string, attr: string): void {
  const num = Number(value);
  if (!NUMBER_RE.test(value) || !Number.isFinite(num) || num < 0 || num > 1) {
    fail(`Invalid ${attr} value "${value}". Expected a number between 0 and 1.`);
  }
}

function validatePaint(
  tag: string,
  attr: string,
  value: string,
  allowLocalGradient: boolean,
  refChecks: RefCheck[],
): void {
  if (
    value === 'none' ||
    value === 'currentColor' ||
    value === 'transparent' ||
    HEX_COLOR_RE.test(value) ||
    DIAGRAM_VAR_RE.test(value)
  ) {
    return;
  }

  if (allowLocalGradient) {
    const urlMatch = LOCAL_URL_RE.exec(value);
    if (urlMatch) {
      refChecks.push({
        kind: 'gradient',
        id: urlMatch[1] ?? '',
        context: `<${tag} ${attr}="${value}">`,
      });
      return;
    }
  }

  fail(`Disallowed ${attr} value "${value}" on <${tag}>.`);
}

function validateAttributeValue(
  tag: string,
  attr: string,
  rawValue: string,
  ids: Map<string, string>,
  refChecks: RefCheck[],
): string {
  const value = rawValue.trim();

  if (attr === 'id') {
    if (!ID_RE.test(value)) {
      fail(`Invalid id "${value}" on <${tag}>.`);
    }
    if (ids.has(value)) {
      fail(`Duplicate id "${value}" in SVG.`);
    }
    ids.set(value, tag);
    return value;
  }

  if (attr === 'class') {
    const tokens = value.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) {
      fail(`Empty class attribute on <${tag}>.`);
    }
    for (const token of tokens) {
      if (!ALLOWED_CLASSES.has(token)) {
        fail(`Disallowed class token "${token}" on <${tag}>.`);
      }
    }
    return tokens.join(' ');
  }

  if (attr === 'data-steps') {
    if (!DATA_STEPS_RE.test(value)) {
      fail(`Invalid data-steps value "${value}" on <${tag}>.`);
    }
    return value;
  }

  if (attr === 'transform') {
    validateTransform(value);
    return value;
  }

  if (attr === 'opacity' || attr === 'fill-opacity' || attr === 'stroke-opacity') {
    validateOpacity(value, attr);
    return value;
  }

  if (attr === 'xmlns') {
    if (value !== 'http://www.w3.org/2000/svg') {
      fail(`Invalid xmlns "${value}". Expected "http://www.w3.org/2000/svg".`);
    }
    return value;
  }

  if (attr === 'viewBox') {
    validateViewBox(value);
    return value;
  }

  if (attr === 'd' || (tag === 'animateMotion' && attr === 'path')) {
    if (!PATH_D_RE.test(value)) {
      fail(`Disallowed path data in ${attr} on <${tag}>.`);
    }
    return value;
  }

  if (attr === 'points') {
    if (!POINTS_RE.test(value)) {
      fail(`Disallowed points value "${value}" on <${tag}>.`);
    }
    return value;
  }

  if (attr === 'fill' || attr === 'stroke') {
    validatePaint(tag, attr, value, true, refChecks);
    return value;
  }

  if (attr === 'color' || attr === 'stop-color') {
    validatePaint(tag, attr, value, false, refChecks);
    return value;
  }

  if (attr === 'marker-start' || attr === 'marker-end') {
    const match = LOCAL_URL_RE.exec(value);
    if (!match) {
      fail(`Disallowed ${attr} value "${value}" on <${tag}>. Must be url(#local-id).`);
    }
    refChecks.push({ kind: 'marker', id: match[1] ?? '', context: `<${tag} ${attr}="${value}">` });
    return value;
  }

  if (attr === 'href' && tag === 'mpath') {
    const match = LOCAL_HASH_REF_RE.exec(value);
    if (!match) {
      fail(`Disallowed mpath href "${value}". Must reference a local #path-id.`);
    }
    refChecks.push({ kind: 'path', id: match[1] ?? '', context: `<mpath href="${value}">` });
    return value;
  }

  if (attr === 'attributeName') {
    if (!ALLOWED_ANIMATED_ATTRS.has(value)) {
      fail(`Disallowed attributeName "${value}" on <${tag}>.`);
    }
    return value;
  }

  if (attr === 'dur') {
    const seconds = parseDurationSeconds(value, 'dur');
    if (seconds < MIN_DURATION_SECONDS || seconds > MAX_DURATION_SECONDS) {
      fail(`Duration "${value}" on <${tag}> must be between 0.2s and 30s.`);
    }
    return value;
  }

  if (attr === 'begin' || attr === 'end') {
    if (value !== 'indefinite') {
      parseDurationSeconds(value, attr);
    }
    return value;
  }

  if (attr === 'repeatCount') {
    if (value !== 'indefinite' && (!NUMBER_RE.test(value) || Number(value) <= 0)) {
      fail(`Invalid repeatCount "${value}" on <${tag}>.`);
    }
    return value;
  }

  if (attr === 'calcMode') {
    if (!['discrete', 'linear', 'paced', 'spline'].includes(value)) {
      fail(`Invalid calcMode "${value}" on <${tag}>.`);
    }
    return value;
  }

  if (attr === 'offset') {
    if (!PERCENT_OR_NUMBER_RE.test(value)) {
      fail(`Invalid stop offset "${value}".`);
    }
    return value;
  }

  return value;
}

function rejectForbiddenXmlConstructs(rawSvg: string): void {
  if (/<!DOCTYPE/i.test(rawSvg)) {
    fail('DOCTYPE declarations are forbidden in SVG files.');
  }
  if (/<!ENTITY/i.test(rawSvg)) {
    fail('ENTITY declarations are forbidden in SVG files.');
  }
  if (/<!--/.test(rawSvg)) {
    fail('XML comments are forbidden in SVG files.');
  }
  if (/<\?/.test(rawSvg)) {
    fail('XML processing instructions are forbidden in SVG files.');
  }
  if (/<!\[CDATA\[/i.test(rawSvg)) {
    fail('CDATA sections are forbidden in SVG files.');
  }
}

type RawOrderedNode = Record<string, unknown>;

function buildSafeElement(
  rawEntry: RawOrderedNode,
  ids: Map<string, string>,
  refChecks: RefCheck[],
  state: { animationCount: number },
  isRoot: boolean,
): SafeNode {
  const keys = Object.keys(rawEntry).filter((k) => k !== ':@');
  const tag = keys[0];
  if (keys.length !== 1 || !tag) {
    fail('Malformed XML node structure in SVG.');
  }

  if (tag === 'style') {
    fail('<style> elements are forbidden in SVG files.');
  }
  if (!ALLOWED_ELEMENTS.has(tag)) {
    fail(`Disallowed SVG element <${tag}>.`);
  }
  if (isRoot && tag !== 'svg') {
    fail(`Root element must be <svg>, got <${tag}>.`);
  }
  if (!isRoot && tag === 'svg') {
    fail('Nested <svg> elements are forbidden.');
  }

  if (ANIMATION_ELEMENTS.has(tag)) {
    state.animationCount += 1;
    if (state.animationCount > MAX_ANIMATIONS) {
      fail(`SVG exceeds maximum of ${MAX_ANIMATIONS} animation elements.`);
    }
  }

  const rawAttrs = (rawEntry[':@'] as Record<string, unknown> | undefined) ?? {};
  const allowedElementAttrs = ELEMENT_ATTRS.get(tag) ?? new Set<string>();
  const attrs: Record<string, string> = {};

  for (const [prefixedKey, rawVal] of Object.entries(rawAttrs)) {
    if (!prefixedKey.startsWith('@_')) {
      fail(`Unexpected attribute key "${prefixedKey}" on <${tag}>.`);
    }
    const attrName = prefixedKey.slice(2);
    const lowerAttr = attrName.toLowerCase();

    if (lowerAttr === 'style') {
      fail(`Inline style attributes are forbidden on <${tag}>.`);
    }
    if (lowerAttr.startsWith('on')) {
      fail(`Event handler attribute "${attrName}" is forbidden on <${tag}>.`);
    }
    if (lowerAttr === 'xlink:href' || attrName.includes(':')) {
      fail(`Namespaced attribute "${attrName}" is forbidden on <${tag}>.`);
    }

    const isAllowed =
      allowedElementAttrs.has(attrName) ||
      (!TEXT_ONLY_ELEMENTS.has(tag) && GLOBAL_SAFE_ATTRS.has(attrName));

    if (!isAllowed) {
      fail(`Disallowed attribute "${attrName}" on <${tag}>.`);
    }

    attrs[attrName] = validateAttributeValue(tag, attrName, String(rawVal), ids, refChecks);
  }

  if (isRoot) {
    if (!attrs.viewBox) {
      fail('Root <svg> must define a valid viewBox attribute.');
    }
    if (attrs.xmlns !== 'http://www.w3.org/2000/svg') {
      fail('Root <svg> must define xmlns="http://www.w3.org/2000/svg".');
    }
  }

  const rawChildren = Array.isArray(rawEntry[tag]) ? (rawEntry[tag] as RawOrderedNode[]) : [];
  const children: Array<SafeNode | string> = [];

  for (const child of rawChildren) {
    if ('#text' in child) {
      const text = String(child['#text']);
      if (text.trim().length > 0) {
        children.push(text);
      }
      continue;
    }

    if (TEXT_ONLY_ELEMENTS.has(tag)) {
      fail(`<${tag}> may contain text children only.`);
    }

    children.push(buildSafeElement(child, ids, refChecks, state, false));
  }

  return { tag, attrs, children };
}

function serializeNode(node: SafeNode): string {
  const attrKeys = Object.keys(node.attrs).sort();
  const attrStr = attrKeys.map((k) => ` ${k}="${escapeXmlAttr(node.attrs[k] ?? '')}"`).join('');

  if (node.children.length === 0) {
    return `<${node.tag}${attrStr}/>`;
  }

  const inner = node.children
    .map((child) => (typeof child === 'string' ? escapeXmlText(child) : serializeNode(child)))
    .join('');

  return `<${node.tag}${attrStr}>${inner}</${node.tag}>`;
}

export function sanitizeSvg(rawSvg: string): SanitizedSvgResult {
  if (typeof rawSvg !== 'string' || rawSvg.trim().length === 0) {
    fail('SVG input is empty.');
  }

  const trimmed = rawSvg.trim();
  rejectForbiddenXmlConstructs(trimmed);

  const validation = XMLValidator.validate(trimmed, {
    allowBooleanAttributes: false,
  });
  if (validation !== true) {
    fail(`Malformed XML in SVG: ${validation.err.msg} (line ${validation.err.line}).`);
  }

  const parser = new XMLParser({
    preserveOrder: true,
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    processEntities: false,
    allowBooleanAttributes: false,
    parseTagValue: false,
    parseAttributeValue: false,
    trimValues: false,
  });

  const parsed = parser.parse(trimmed) as RawOrderedNode[];
  const elementRoots = parsed.filter((node) => {
    if ('#text' in node) {
      return String(node['#text']).trim().length > 0;
    }
    return true;
  });

  const firstRoot = elementRoots[0];
  if (elementRoots.length !== 1 || !firstRoot || '#text' in firstRoot) {
    fail('SVG document must contain exactly one root <svg> element.');
  }

  const ids = new Map<string, string>();
  const refChecks: RefCheck[] = [];
  const state = { animationCount: 0 };

  const root = buildSafeElement(firstRoot, ids, refChecks, state, true);

  for (const ref of refChecks) {
    const targetTag = ids.get(ref.id);
    if (!targetTag) {
      fail(`Broken local reference "#${ref.id}" in ${ref.context}.`);
    }
    if (ref.kind === 'gradient' && !GRADIENT_ELEMENTS.has(targetTag)) {
      fail(`Reference "#${ref.id}" in ${ref.context} must point to a gradient element.`);
    }
    if (ref.kind === 'marker' && targetTag !== 'marker') {
      fail(`Reference "#${ref.id}" in ${ref.context} must point to a <marker> element.`);
    }
    if (ref.kind === 'path' && targetTag !== 'path') {
      fail(`Reference "#${ref.id}" in ${ref.context} must point to a <path> element.`);
    }
  }

  return {
    sanitizedSvg: serializeNode(root),
    animationCount: state.animationCount,
    ids: [...ids.keys()],
  };
}
