'use client';

import { useEffect, useState } from 'react';

interface MermaidRenderState {
  svg: string | null;
  error: string | null;
}

export function useMermaidRender(definition: string, diagramId: string): MermaidRenderState {
  const [state, setState] = useState<MermaidRenderState>({ svg: null, error: null });

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        // Dynamic import strictly inside client hook keeps mermaid out of initial route bundles.
        const { default: mermaid } = await import('mermaid');
        const isLight = document.documentElement.dataset.theme === 'light';
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: isLight ? 'default' : 'dark',
        });
        const renderId = `mmd-${diagramId.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
        const { svg } = await mermaid.render(renderId, definition);
        if (!cancelled) {
          setState({ svg, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            svg: null,
            error: err instanceof Error ? err.message : 'Failed to render Mermaid diagram.',
          });
        }
      }
    }

    void renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [definition, diagramId]);

  return state;
}
