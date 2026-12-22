import fs from 'node:fs';
import path from 'node:path';
import { LOCALES } from '@/config/locales';
import { SITE_CONFIG } from '@/config/site';
import { getAllQuestions, resolveQuestion } from '@/lib/content/registry.core';

const outRoot = path.join(process.cwd(), 'public', 'md');
fs.rmSync(outRoot, { recursive: true, force: true });

function cleanMdxForMarkdown(
  body: string,
  canonicalUrl: string,
  mermaidDiagrams: Record<string, string>,
): string {
  return body
    .replace(/<InteractiveDiagram[^>]*\/>/g, `> Interactive diagram available at: ${canonicalUrl}`)
    .replace(/<SvgDiagram[^>]*\/>/g, `> Visual SVG diagram available at: ${canonicalUrl}`)
    .replace(/<MermaidDiagram\s+file="([^"]+)"[^>]*\/>/g, (_match, file: string) => {
      const def = mermaidDiagrams[file];
      if (!def) return `> Diagram available at: ${canonicalUrl}`;
      return `\`\`\`mermaid\n${def.trim()}\n\`\`\``;
    })
    .replace(/<Callout(?:\s+[^>]*)?>([\s\S]*?)<\/Callout>/g, (_match, inner: string) => {
      const lines = inner.trim().split('\n');
      return lines.map((line) => (line.trim() ? `> ${line}` : '>')).join('\n');
    })
    .trim();
}

const questions = getAllQuestions();
let count = 0;

for (const locale of LOCALES) {
  for (const q of questions) {
    const resolved = resolveQuestion(locale, q.track, q.category, q.slug);
    if (!resolved) continue;

    const canonicalUrl = `${SITE_CONFIG.baseUrl}/${locale}/${q.track}/${q.category}/${q.slug}`;
    const body = cleanMdxForMarkdown(resolved.mdxBody, canonicalUrl, resolved.diagrams.mermaid);

    const sections: string[] = [
      `# ${resolved.frontmatter.title}`,
      '',
      `- **Track:** ${resolved.track.title.en}`,
      `- **Category:** ${resolved.category.title.en}`,
      `- **Level:** ${resolved.meta.level}`,
      `- **URL:** ${canonicalUrl}`,
      '',
      `> ${resolved.frontmatter.summary}`,
      '',
      body,
      '',
      '## Senior Insight',
      '',
      resolved.frontmatter.seniorInsight,
    ];

    if (resolved.frontmatter.followUps.length > 0) {
      sections.push('', '## Follow-up Questions', '');
      for (const item of resolved.frontmatter.followUps) {
        sections.push(`- ${item}`);
      }
    }

    if (resolved.meta.references.length > 0) {
      sections.push('', '## References', '');
      for (const ref of resolved.meta.references) {
        sections.push(`- [${ref.title}](${ref.url}) (${ref.type})`);
      }
    }

    const outDir = path.join(outRoot, locale, q.track, q.category);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, `${q.slug}.md`), `${sections.join('\n').trim()}\n`, 'utf8');
    count += 1;
  }
}

console.log(`[generate-markdown] Wrote ${count} static Markdown files under public/md/.`);
