import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';

export const ALLOWED_MDX_COMPONENT_NAMES = new Set([
  'InteractiveDiagram',
  'SvgDiagram',
  'MermaidDiagram',
  'Callout',
  'SeniorInsight',
  'ComparisonTable',
  'CodeGroup',
  'FollowUps',
]);

const mdxSecurityProcessor = unified().use(remarkParse).use(remarkGfm).use(remarkMdx);

/**
 * Verifies MDX source contains zero ESM imports/exports, JS expressions,
 * raw HTML, <References />, or non-allowlisted JSX components.
 */
export function assertSafeMdxSource(source: string): void {
  const tree = mdxSecurityProcessor.parse(source);

  visit(tree, (node: unknown) => {
    const n = node as { type: string; name?: string };

    if (n.type === 'mdxjsEsm') {
      throw new Error('ESM import/export statements are forbidden in MDX.');
    }
    if (n.type === 'mdxFlowExpression' || n.type === 'mdxTextExpression') {
      throw new Error('Arbitrary JS expressions are forbidden in MDX.');
    }
    if (n.type === 'html') {
      throw new Error('Raw HTML nodes are forbidden in MDX.');
    }
    if (n.type === 'mdxJsxFlowElement' || n.type === 'mdxJsxTextElement') {
      const name = n.name ?? '';
      if (name === 'References') {
        throw new Error('<References /> is forbidden in MDX; store references in meta.json.');
      }
      if (!ALLOWED_MDX_COMPONENT_NAMES.has(name)) {
        throw new Error(`Disallowed MDX component <${name} />.`);
      }
    }
  });
}
