'use client';

import { useMemo } from 'react';
import { useScrollSpy } from '../hooks/useScrollSpy';

export interface TocHeading {
  id: string;
  text: string;
}

interface TableOfContentsProps {
  heading: string;
  items: TocHeading[];
}

export function TableOfContents({ heading, items }: TableOfContentsProps) {
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const activeId = useScrollSpy(ids);

  if (items.length === 0) {
    return null;
  }

  return (
    <div>
      <p className="mb-3 font-mono text-[0.68rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">
        {heading}
      </p>
      <nav aria-label={heading} className="toc-nav border-s border-border">
        <ul className="space-y-1">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`-ms-px block border-s border-transparent py-1 ps-3 text-xs leading-snug transition-colors hover:text-foreground ${
                    isActive
                      ? 'target-current border-brand font-semibold text-foreground'
                      : 'text-muted-foreground'
                  }`}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
