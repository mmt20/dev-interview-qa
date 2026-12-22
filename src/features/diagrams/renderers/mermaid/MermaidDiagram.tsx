'use client';

import { useMermaidRender } from '../../hooks/useMermaidRender';

interface MermaidDiagramProps {
  definition: string;
  diagramId: string;
  caption?: string;
}

export function MermaidDiagram({ definition, diagramId, caption }: MermaidDiagramProps) {
  const { svg, error } = useMermaidRender(definition, diagramId);

  return (
    <figure className="dg">
      {error ? (
        <p role="alert" className="text-xs text-(--muted)">
          {error}
        </p>
      ) : svg ? (
        <div
          dir="ltr"
          className="overflow-x-auto"
          // Safe: produced strictly by mermaid with securityLevel: 'strict' and htmlLabels: false.
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div
          aria-busy="true"
          className="h-32 w-full animate-pulse rounded-md border border-(--border) bg-(--surface)"
        />
      )}
      {caption ? <figcaption className="mt-2 text-xs text-(--muted)">{caption}</figcaption> : null}
    </figure>
  );
}
