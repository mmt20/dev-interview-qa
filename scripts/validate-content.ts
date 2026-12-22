import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type { Code, Heading, Image, Link, Text } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { sanitizeSvg, SvgSanitizationError } from '@/lib/mdx/svg-sanitizer.core';
import { InteractiveDiagramSpecSchema } from '@/schemas/diagram.schema';
import { LocalizedFrontmatterSchema } from '@/schemas/frontmatter.schema';
import { QuestionMetaSchema } from '@/schemas/question-meta.schema';
import { SlugSchema, TracksConfigSchema } from '@/schemas/track.schema';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content');
const TRACKS_PATH = path.join(CONTENT_DIR, 'tracks.json');

const ALLOWED_MDX_COMPONENTS = new Set([
  'InteractiveDiagram',
  'SvgDiagram',
  'MermaidDiagram',
  'Callout',
  'SeniorInsight',
  'ComparisonTable',
  'CodeGroup',
  'FollowUps',
]);

const DIAGRAM_JSX_COMPONENTS = new Set(['InteractiveDiagram', 'SvgDiagram', 'MermaidDiagram']);
const FORBIDDEN_URL_SCHEMES = /^\s*(?:javascript|vbscript|data):/i;
const FORBIDDEN_HEADINGS = /^(?:references|المراجع)$/i;
const ALLOWED_MERMAID_HEADER =
  /^(?:flowchart|graph|sequenceDiagram|stateDiagram-v2|stateDiagram|classDiagram|erDiagram)\b/;
const MAX_MERMAID_BYTES = 32_768;

interface QuestionRecord {
  track: string;
  category: string;
  slug: string;
  routeBase: string;
  hasAr: boolean;
  headings: { en: Set<string>; ar: Set<string> };
  internalLinks: Array<{ source: string; url: string }>;
}

const mdxProcessor = unified().use(remarkParse).use(remarkGfm).use(remarkMdx);

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function extractHeadingText(heading: Heading): string {
  let out = '';
  visit(heading, 'text', (t: Text) => {
    out += t.value;
  });
  return out.trim();
}

function validateMermaidContent(content: string, source: string, errors: string[]): void {
  const bytes = Buffer.byteLength(content, 'utf8');
  if (bytes === 0) {
    errors.push(`${source}: Mermaid diagram is empty.`);
    return;
  }
  if (bytes > MAX_MERMAID_BYTES) {
    errors.push(`${source}: Mermaid diagram exceeds ${MAX_MERMAID_BYTES} bytes (${bytes}).`);
  }
  const firstMeaningful = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 0 && !l.startsWith('%%'));
  if (!firstMeaningful || !ALLOWED_MERMAID_HEADER.test(firstMeaningful)) {
    errors.push(
      `${source}: Mermaid diagram must start with an allowed diagram type header (got "${firstMeaningful ?? ''}").`,
    );
  }
  if (/\bclick\s+\S+/i.test(content)) {
    errors.push(`${source}: Mermaid interactive "click" directives are forbidden.`);
  }
  if (/<script/i.test(content) || /javascript:/i.test(content)) {
    errors.push(`${source}: Mermaid diagram contains forbidden script or javascript: directive.`);
  }
}

function validateDiagramSpec(
  filePath: string,
  rel: string,
  hasAr: boolean,
  referencedFiles: Set<string>,
  diagramsDir: string,
  errors: string[],
): void {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    errors.push(`${rel}: Invalid JSON (${(err as Error).message}).`);
    return;
  }
  const result = InteractiveDiagramSpecSchema.safeParse(parsedJson);
  if (!result.success) {
    errors.push(`${rel}: Schema validation failed: ${result.error.message}`);
    return;
  }

  const spec = result.data;
  const totalSteps = spec.lanes.reduce((sum, lane) => sum + lane.steps.length, 0);

  if (hasAr) {
    if (!spec.title.ar) {
      errors.push(`${rel}: Missing Arabic title.ar (required when ar.mdx exists).`);
    }
    if (!spec.ariaLabel.ar) {
      errors.push(`${rel}: Missing Arabic ariaLabel.ar (required when ar.mdx exists).`);
    }
    for (const lane of spec.lanes) {
      if (lane.label && !lane.label.ar) {
        errors.push(`${rel}: Lane "${lane.id}" missing Arabic label.ar.`);
      }
      for (const step of lane.steps) {
        if (!step.title.ar || !step.explanation.ar) {
          errors.push(`${rel}: Step "${step.id}" missing Arabic title.ar or explanation.ar.`);
        }
      }
    }
  }

  if (spec.scene.kind === 'primitives') {
    for (const el of spec.scene.elements) {
      if ('activeSteps' in el && Array.isArray(el.activeSteps)) {
        for (const stepIdx of el.activeSteps) {
          if (stepIdx < 0 || stepIdx >= totalSteps) {
            errors.push(
              `${rel}: Element "${el.id}" references out-of-bounds step ${stepIdx} (valid: 0..${totalSteps - 1}).`,
            );
          }
        }
      }
    }
  } else if (spec.scene.kind === 'svg-file') {
    const svgFile = spec.scene.file;
    referencedFiles.add(svgFile);
    if (!fs.existsSync(path.join(diagramsDir, svgFile))) {
      errors.push(`${rel}: Referenced svg-file "${svgFile}" does not exist in diagrams/.`);
    }
  }
}

function getJsxFileAttribute(node: { attributes?: Array<Record<string, unknown>> }): string | null {
  const attrs = node.attributes ?? [];
  for (const attr of attrs) {
    if (attr.type === 'mdxJsxAttribute' && attr.name === 'file' && typeof attr.value === 'string') {
      return attr.value;
    }
  }
  return null;
}

function validateMdxFile(
  filePath: string,
  rel: string,
  diagramsDir: string,
  manifestDiagramFiles: Set<string>,
  errors: string[],
): { headings: Set<string>; internalLinks: Array<{ source: string; url: string }> } {
  const headings = new Set<string>();
  const internalLinks: Array<{ source: string; url: string }> = [];

  const raw = fs.readFileSync(filePath, 'utf8');
  let parsedMatter: matter.GrayMatterFile<string>;
  try {
    parsedMatter = matter(raw);
  } catch (err) {
    errors.push(`${rel}: Failed to parse frontmatter (${(err as Error).message}).`);
    return { headings, internalLinks };
  }

  const fmResult = LocalizedFrontmatterSchema.safeParse(parsedMatter.data);
  if (!fmResult.success) {
    errors.push(`${rel}: Frontmatter validation failed: ${fmResult.error.message}`);
  }

  let tree: ReturnType<typeof mdxProcessor.parse>;
  try {
    tree = mdxProcessor.parse(parsedMatter.content);
  } catch (err) {
    errors.push(`${rel}: MDX syntax error: ${(err as Error).message}`);
    return { headings, internalLinks };
  }

  visit(tree, (node: unknown) => {
    const n = node as {
      type: string;
      name?: string;
      attributes?: Array<Record<string, unknown>>;
    };

    if (n.type === 'mdxjsEsm') {
      errors.push(`${rel}: ESM import/export statements are forbidden in MDX.`);
    } else if (n.type === 'mdxFlowExpression' || n.type === 'mdxTextExpression') {
      errors.push(`${rel}: Arbitrary JS expressions are forbidden in MDX.`);
    } else if (n.type === 'html') {
      errors.push(`${rel}: Raw HTML nodes are forbidden in MDX.`);
    } else if (n.type === 'mdxJsxFlowElement' || n.type === 'mdxJsxTextElement') {
      const compName = n.name ?? '';
      if (compName === 'References') {
        errors.push(
          `${rel}: <References /> is forbidden in MDX; store references exclusively in meta.json.`,
        );
      } else if (!ALLOWED_MDX_COMPONENTS.has(compName)) {
        errors.push(`${rel}: Disallowed MDX component <${compName} />.`);
      } else if (DIAGRAM_JSX_COMPONENTS.has(compName)) {
        const fileAttr = getJsxFileAttribute(n);
        if (!fileAttr) {
          errors.push(`${rel}: <${compName} /> requires a string "file" attribute.`);
        } else {
          if (!manifestDiagramFiles.has(fileAttr)) {
            errors.push(
              `${rel}: <${compName} file="${fileAttr}" /> is missing from meta.json diagrams.`,
            );
          }
          if (!fs.existsSync(path.join(diagramsDir, fileAttr))) {
            errors.push(`${rel}: <${compName} file="${fileAttr}" /> does not exist in diagrams/.`);
          }
        }
      }
    }
  });

  visit(tree, 'heading', (node: Heading) => {
    const text = extractHeadingText(node);
    if (FORBIDDEN_HEADINGS.test(text)) {
      errors.push(
        `${rel}: Manual "${text}" heading is forbidden; references live exclusively in meta.json.`,
      );
    }
    const slug = slugifyHeading(text);
    if (slug) headings.add(slug);
  });

  visit(tree, 'link', (node: Link) => {
    if (FORBIDDEN_URL_SCHEMES.test(node.url)) {
      errors.push(`${rel}: Forbidden URL scheme in link "${node.url}".`);
      return;
    }
    if (/^\/(?:en|ar)(?:\/|$|#)/.test(node.url)) {
      internalLinks.push({ source: rel, url: node.url });
    }
  });

  visit(tree, 'image', (node: Image) => {
    if (FORBIDDEN_URL_SCHEMES.test(node.url)) {
      errors.push(`${rel}: Forbidden URL scheme in image "${node.url}".`);
    }
  });

  visit(tree, 'code', (node: Code) => {
    if (node.lang === 'mermaid') {
      validateMermaidContent(node.value, `${rel} (mermaid fence)`, errors);
    }
  });

  visit(tree, 'text', (node: Text, _index, parent) => {
    if (parent?.type === 'tableCell') return;
    if (node.value.includes(' | ')) {
      errors.push(
        `${rel}: Migration delimiter ' | ' leaked into prose: "${node.value.slice(0, 60)}"`,
      );
    }
  });

  return { headings, internalLinks };
}

function main() {
  const errors: string[] = [];

  if (!fs.existsSync(TRACKS_PATH)) {
    console.error('[validate-content] FAILED: Missing content/tracks.json.');
    process.exit(1);
  }

  let tracksData: unknown;
  try {
    tracksData = JSON.parse(fs.readFileSync(TRACKS_PATH, 'utf8'));
  } catch (err) {
    console.error(
      `[validate-content] FAILED: Invalid content/tracks.json (${(err as Error).message}).`,
    );
    process.exit(1);
  }

  const tracksResult = TracksConfigSchema.safeParse(tracksData);
  if (!tracksResult.success) {
    console.error(
      `[validate-content] FAILED: tracks.json schema error:\n${tracksResult.error.message}`,
    );
    process.exit(1);
  }

  const tracks = tracksResult.data.tracks;
  const trackMap = new Map<string, { idPrefix: string; categories: Set<string> }>();

  for (const track of tracks) {
    if (trackMap.has(track.slug)) {
      errors.push(`content/tracks.json: Duplicate track slug "${track.slug}".`);
      continue;
    }
    const categories = new Set<string>();
    for (const cat of track.categories) {
      if (categories.has(cat.slug)) {
        errors.push(
          `content/tracks.json: Duplicate category "${cat.slug}" in track "${track.slug}".`,
        );
      }
      categories.add(cat.slug);
    }
    trackMap.set(track.slug, { idPrefix: track.idPrefix, categories });
  }

  const seenIds = new Set<string>();
  const questions = new Map<string, QuestionRecord>();
  let questionCount = 0;
  let arCount = 0;
  let diagramCount = 0;

  for (const [trackSlug, trackInfo] of trackMap.entries()) {
    const trackDir = path.join(CONTENT_DIR, trackSlug);
    if (!fs.existsSync(trackDir)) continue;

    for (const catEntry of fs.readdirSync(trackDir, { withFileTypes: true })) {
      if (!catEntry.isDirectory()) continue;
      const catSlug = catEntry.name;
      if (!trackInfo.categories.has(catSlug)) {
        errors.push(
          `content/${trackSlug}/${catSlug}: Category is not registered in content/tracks.json.`,
        );
        continue;
      }

      const catDir = path.join(trackDir, catSlug);
      for (const qEntry of fs.readdirSync(catDir, { withFileTypes: true })) {
        if (!qEntry.isDirectory()) continue;
        const slug = qEntry.name;
        const qDir = path.join(catDir, slug);
        const qRel = path.relative(ROOT, qDir).replace(/\\/g, '/');

        if (!SlugSchema.safeParse(slug).success) {
          errors.push(`${qRel}: Folder slug must be lowercase kebab-case.`);
        }

        const metaPath = path.join(qDir, 'meta.json');
        const enPath = path.join(qDir, 'en.mdx');
        const arPath = path.join(qDir, 'ar.mdx');
        const diagramsDir = path.join(qDir, 'diagrams');

        if (!fs.existsSync(metaPath)) {
          errors.push(`${qRel}: Missing required meta.json.`);
          continue;
        }
        if (!fs.existsSync(enPath)) {
          errors.push(`${qRel}: Missing required en.mdx.`);
          continue;
        }

        let metaRaw: unknown;
        try {
          metaRaw = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        } catch (err) {
          errors.push(`${qRel}/meta.json: Invalid JSON (${(err as Error).message}).`);
          continue;
        }

        const metaResult = QuestionMetaSchema.safeParse(metaRaw);
        if (!metaResult.success) {
          errors.push(`${qRel}/meta.json: Schema validation failed: ${metaResult.error.message}`);
          continue;
        }

        const meta = metaResult.data;
        questionCount += 1;

        if (!meta.id.startsWith(`${trackInfo.idPrefix}-`)) {
          errors.push(
            `${qRel}/meta.json: Question ID "${meta.id}" must start with "${trackInfo.idPrefix}-".`,
          );
        }
        if (seenIds.has(meta.id)) {
          errors.push(`${qRel}/meta.json: Duplicate question ID "${meta.id}".`);
        }
        seenIds.add(meta.id);

        if ((trackSlug === 'backend' || trackSlug === 'devops') && meta.references.length === 0) {
          errors.push(
            `${qRel}/meta.json: At least one reference is required for "${trackSlug}" questions.`,
          );
        }

        const hasAr = fs.existsSync(arPath);
        if (hasAr) arCount += 1;

        const manifestDiagramFiles = new Set<string>();
        const referencedDiagramFiles = new Set<string>();
        for (const diag of meta.diagrams) {
          if (manifestDiagramFiles.has(diag.file)) {
            errors.push(`${qRel}/meta.json: Duplicate diagram file "${diag.file}" in manifest.`);
          }
          manifestDiagramFiles.add(diag.file);
          referencedDiagramFiles.add(diag.file);
          const diagPath = path.join(diagramsDir, diag.file);
          const diagRel = `${qRel}/diagrams/${diag.file}`;
          if (!fs.existsSync(diagPath)) {
            errors.push(`${diagRel}: Listed in meta.json diagrams but file does not exist.`);
            continue;
          }
          diagramCount += 1;
          if (diag.type === 'interactive') {
            validateDiagramSpec(
              diagPath,
              diagRel,
              hasAr,
              referencedDiagramFiles,
              diagramsDir,
              errors,
            );
          } else if (diag.type === 'svg') {
            try {
              sanitizeSvg(fs.readFileSync(diagPath, 'utf8'));
            } catch (err) {
              const msg = err instanceof SvgSanitizationError ? err.message : String(err);
              errors.push(`${diagRel}: SVG sanitization failed: ${msg}`);
            }
          } else if (diag.type === 'mermaid') {
            validateMermaidContent(fs.readFileSync(diagPath, 'utf8'), diagRel, errors);
          }
        }

        if (fs.existsSync(diagramsDir)) {
          for (const dFile of fs.readdirSync(diagramsDir)) {
            if (!referencedDiagramFiles.has(dFile)) {
              errors.push(
                `${qRel}/diagrams/${dFile}: Orphan diagram file not referenced in meta.json or diagram spec.`,
              );
            }
          }
        }

        const enInfo = validateMdxFile(
          enPath,
          `${qRel}/en.mdx`,
          diagramsDir,
          manifestDiagramFiles,
          errors,
        );
        const arInfo = hasAr
          ? validateMdxFile(arPath, `${qRel}/ar.mdx`, diagramsDir, manifestDiagramFiles, errors)
          : { headings: new Set<string>(), internalLinks: [] };

        const routeBase = `${trackSlug}/${catSlug}/${slug}`;
        questions.set(routeBase, {
          track: trackSlug,
          category: catSlug,
          slug,
          routeBase,
          hasAr,
          headings: { en: enInfo.headings, ar: arInfo.headings },
          internalLinks: [...enInfo.internalLinks, ...arInfo.internalLinks],
        });
      }
    }
  }

  // Validate internal links & heading anchors across the entire registry
  for (const record of questions.values()) {
    for (const { source, url } of record.internalLinks) {
      const [rawPath = '', rawHash] = url.split('#');
      const parts = rawPath.split('/').filter(Boolean);
      const locale = (parts[0] ?? 'en') as 'en' | 'ar';
      if (parts.length === 1) continue; // /{locale}
      const p1 = parts[1];
      const p2 = parts[2];
      const p3 = parts[3];
      if (parts.length === 2 && p1 && (p1 === 'flashcards' || trackMap.has(p1))) continue;
      if (parts.length === 3 && p1 && p2) {
        const track = trackMap.get(p1);
        if (!track || !track.categories.has(p2)) {
          errors.push(`${source}: Broken internal category link "${url}".`);
        }
        continue;
      }
      if (parts.length === 4 && p1 && p2 && p3) {
        const key = `${p1}/${p2}/${p3}`;
        const target = questions.get(key);
        if (!target) {
          errors.push(`${source}: Broken internal question link "${url}".`);
          continue;
        }
        if (rawHash) {
          const targetHeadings =
            locale === 'ar' && target.hasAr ? target.headings.ar : target.headings.en;
          if (!targetHeadings.has(rawHash)) {
            errors.push(`${source}: Broken internal heading anchor "${url}".`);
          }
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error(`[validate-content] FAILED (${errors.length} issue(s)):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[validate-content] PASSED (${questionCount} questions, ${arCount} AR translations, ${diagramCount} diagrams, 0 errors).`,
  );
}

main();
