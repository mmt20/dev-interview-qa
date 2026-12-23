'use client';

import { ArrowRight, Bookmark, Clock, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/config/locales';
import type { SearchTrackFilter } from '../hooks/useCommandPalette';

interface CommandPaletteDiscoveryProps {
  locale: Locale;
  recentSearches: string[];
  recentSearchesLabel: string;
  clearRecentLabel: string;
  quickJumpsLabel: string;
  trackLabels: Record<Exclude<SearchTrackFilter, 'all'>, string>;
  flashcardsLabel: string;
  savedQuestionsLabel?: string;
  savedFlashcardsLabel?: string;
  onSelectRecent: (value: string) => void;
  onClearRecents: () => void;
  onNavigateToPath: (href: string) => void;
}

export function CommandPaletteDiscovery({
  locale,
  recentSearches,
  recentSearchesLabel,
  clearRecentLabel,
  quickJumpsLabel,
  trackLabels,
  flashcardsLabel,
  savedQuestionsLabel,
  savedFlashcardsLabel,
  onSelectRecent,
  onClearRecents,
  onNavigateToPath,
}: CommandPaletteDiscoveryProps) {
  return (
    <>
      {recentSearches.length > 0 ? (
        <div className="mb-3 space-y-1.5 border-b border-border px-1 pb-3">
          <div className="flex items-center justify-between px-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[0.66rem] uppercase tracking-[0.04em] text-muted-foreground">
              <Clock className="size-3" aria-hidden="true" />
              <span>{recentSearchesLabel}</span>
            </span>
            <Button variant="ghost" size="xs" onClick={onClearRecents}>
              <Trash2 className="size-3" aria-hidden="true" />
              <span>{clearRecentLabel}</span>
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5 px-2">
            {recentSearches.map((item) => (
              <Button key={item} variant="outline" size="xs" onClick={() => onSelectRecent(item)}>
                {item}
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mb-2 space-y-1.5 border-b border-border px-1 pb-2.5">
        <p className="px-2 font-mono text-[0.66rem] uppercase tracking-[0.04em] text-muted-foreground">
          {quickJumpsLabel}
        </p>
        <div className="flex flex-wrap gap-1.5 px-2">
          <Button
            variant="secondary"
            size="xs"
            onClick={() => onNavigateToPath(`/${locale}/frontend`)}
          >
            <span>{trackLabels.frontend}</span>
            <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => onNavigateToPath(`/${locale}/backend`)}
          >
            <span>{trackLabels.backend}</span>
            <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => onNavigateToPath(`/${locale}/devops`)}
          >
            <span>{trackLabels.devops}</span>
            <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => onNavigateToPath(`/${locale}/flashcards`)}
          >
            <span>{flashcardsLabel}</span>
            <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
          </Button>
          {savedQuestionsLabel ? (
            <Button
              variant="secondary"
              size="xs"
              onClick={() => onNavigateToPath(`/${locale}/saved`)}
            >
              <Bookmark className="size-3 text-brand" aria-hidden="true" />
              <span>{savedQuestionsLabel}</span>
              <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
            </Button>
          ) : null}
          {savedFlashcardsLabel ? (
            <Button
              variant="secondary"
              size="xs"
              onClick={() => onNavigateToPath(`/${locale}/flashcards?saved=1`)}
            >
              <Bookmark className="size-3 text-brand" aria-hidden="true" />
              <span>{savedFlashcardsLabel}</span>
              <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>
    </>
  );
}
