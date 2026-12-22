'use client';

import { useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import type { Locale } from '@/config/locales';
import type { SearchIndexEntry } from '@/schemas/search-index.schema';
import { splitHighlightMatches } from '../hooks/useFuzzySearch';

interface ResultRowProps {
  entry: SearchIndexEntry;
  locale: Locale;
  query: string;
  diagramLabel: string;
  isActive: boolean;
  onSelect: () => void;
  onHover: () => void;
}

export function ResultRow({
  entry,
  locale,
  query,
  diagramLabel,
  isActive,
  onSelect,
  onHover,
}: ResultRowProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const showUntranslated = locale === 'ar' && !entry.hasTranslation;
  const titleSegments = splitHighlightMatches(entry.title, query);

  useEffect(() => {
    if (isActive && typeof buttonRef.current?.scrollIntoView === 'function') {
      buttonRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [isActive]);

  return (
    <li>
      <button
        ref={buttonRef}
        type="button"
        onClick={onSelect}
        onMouseEnter={onHover}
        aria-selected={isActive}
        role="option"
        className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-md px-3 py-2.5 text-start transition-colors ${
          isActive ? 'bg-secondary text-foreground' : 'text-(--ink-secondary) hover:bg-secondary/50'
        }`}
      >
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm font-medium text-foreground">
            {titleSegments.map((seg, i) =>
              seg.match ? (
                <mark
                  key={`${seg.text}-${i}`}
                  className="rounded-xs bg-(--brand-soft) px-0.5 text-brand"
                >
                  {seg.text}
                </mark>
              ) : (
                <span key={`${seg.text}-${i}`}>{seg.text}</span>
              ),
            )}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[0.65rem] text-muted-foreground">
            <span className="truncate">
              {entry.track} / {entry.category}
            </span>
            {entry.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="h-4 px-1.5 text-[0.58rem]">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
          {entry.hasDiagram ? (
            <Badge variant="brand" className="h-4 px-1.5 font-mono text-[0.58rem]">
              {diagramLabel}
            </Badge>
          ) : null}
          {showUntranslated ? (
            <Badge variant="outline" className="h-4 px-1.5 font-mono text-[0.58rem]">
              EN
            </Badge>
          ) : null}
          <Badge variant="outline" className="h-4 px-1.5 font-mono text-[0.58rem] uppercase">
            {entry.level}
          </Badge>
        </div>
      </button>
    </li>
  );
}
