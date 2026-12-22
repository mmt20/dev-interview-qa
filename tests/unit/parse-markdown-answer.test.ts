import { describe, expect, it } from 'vitest';
import { parseMarkdownAnswer } from '@/features/flashcards/engine/parse-markdown-answer';

const SAMPLE_MD = `# Closure

- **Track:** Frontend
- **Category:** JavaScript
- **Level:** mid
- **URL:** https://example.com/en/frontend/javascript/closure

> A Closure is the combination of a function and its lexical environment.

A Closure is the combination of a function and its lexical environment.

> Interactive diagram available at: https://example.com/en/frontend/javascript/closure

## Code Example

\`\`\`ts
function createCounter() {
  let count = 0;
  return () => ++count;
}
\`\`\`

### Steps

1. Outer function runs.
2. Inner function keeps reference.

## Comparison

| Aspect | Value |
| --- | --- |
| Memory | Retained |

> Key takeaway note.

- Encapsulation
- Memoization

## Senior Insight

Do not duplicate this in parsed blocks.

## Follow-up Questions

- What is a stale closure?
`;

describe('parseMarkdownAnswer', () => {
  it('strips generated headers, deduplicates summary, and stops at Senior Insight', () => {
    const blocks = parseMarkdownAnswer(
      SAMPLE_MD,
      'A Closure is the combination of a function and its lexical environment.',
    );

    expect(blocks).toEqual([
      { kind: 'heading', level: 2, text: 'Code Example' },
      {
        kind: 'code',
        lang: 'ts',
        code: 'function createCounter() {\n  let count = 0;\n  return () => ++count;\n}',
      },
      { kind: 'heading', level: 3, text: 'Steps' },
      {
        kind: 'list',
        ordered: true,
        items: ['Outer function runs.', 'Inner function keeps reference.'],
      },
      { kind: 'heading', level: 2, text: 'Comparison' },
      {
        kind: 'table',
        headers: ['Aspect', 'Value'],
        rows: [['Memory', 'Retained']],
      },
      { kind: 'blockquote', text: 'Key takeaway note.' },
      { kind: 'list', ordered: false, items: ['Encapsulation', 'Memoization'] },
    ]);
  });

  it('keeps the first paragraph when it differs from the summary', () => {
    const md = `# Title\n\n> Summary sentence.\n\nExtra context paragraph.\n\n## References\n\n- Link`;
    const blocks = parseMarkdownAnswer(md, 'Summary sentence.');
    expect(blocks).toEqual([{ kind: 'paragraph', text: 'Extra context paragraph.' }]);
  });
});
