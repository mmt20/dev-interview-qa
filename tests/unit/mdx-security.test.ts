import { describe, expect, it } from 'vitest';
import { assertSafeMdxSource } from '@/lib/mdx/security.core';

describe('MDX security AST guard', () => {
  it('accepts safe markdown and allowlisted components', () => {
    const safe = `
## Example

<InteractiveDiagram file="main.diagram.json" />

<Callout variant="tip" title="Remember">
  Keep closures lean.
</Callout>
`;
    expect(() => assertSafeMdxSource(safe)).not.toThrow();
  });

  it('rejects <References /> in MDX', () => {
    expect(() => assertSafeMdxSource('<References />')).toThrow(/forbidden/i);
  });

  it('rejects unknown JSX components', () => {
    expect(() => assertSafeMdxSource('<CustomEvil />')).toThrow(/Disallowed MDX component/i);
  });

  it('rejects ESM import/export statements', () => {
    expect(() => assertSafeMdxSource("import fs from 'node:fs';")).toThrow(/import\/export/i);
  });

  it('rejects arbitrary JS expressions', () => {
    expect(() => assertSafeMdxSource('{process.env.SECRET}')).toThrow(/JS expressions/i);
  });
});
