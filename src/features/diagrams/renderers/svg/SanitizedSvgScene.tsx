'use client';

import { useEffect, useRef } from 'react';

interface SanitizedSvgSceneProps {
  /** Pre-sanitized canonical SVG emitted exclusively by sanitizeSvg() at build time */
  sanitizedSvg: string;
  caption?: string;
  activeStep?: number;
}

export function SanitizedSvgScene({ sanitizedSvg, caption, activeStep }: SanitizedSvgSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const svg = container.querySelector('svg');
    if (!svg) return;

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      if (
        typeof svg.pauseAnimations === 'function' &&
        typeof svg.unpauseAnimations === 'function'
      ) {
        if (mql.matches) svg.pauseAnimations();
        else svg.unpauseAnimations();
      }
    };
    syncMotion();
    mql.addEventListener('change', syncMotion);

    if (activeStep !== undefined) {
      const nodes = svg.querySelectorAll('[data-steps]');
      for (const node of nodes) {
        const steps = (node.getAttribute('data-steps') ?? '').split(/\s+/);
        node.classList.toggle('on', steps.includes(String(activeStep)));
      }
    }

    return () => mql.removeEventListener('change', syncMotion);
  }, [activeStep, sanitizedSvg]);

  return (
    <figure className="dg">
      <div
        ref={containerRef}
        dir="ltr"
        className="dgv"
        // Safe: sanitizedSvg is rebuilt from allowlist AST + canonical XML serializer at build time.
        dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
      />
      {caption ? <figcaption className="mt-2 text-xs text-(--muted)">{caption}</figcaption> : null}
    </figure>
  );
}
