'use client';

import { ArrowRight, Bookmark, Clock, Search, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/kbd';
import type { Locale } from '@/config/locales';
import {
  useCommandPalette,
  type SearchLevelFilter,
  type SearchTrackFilter,
} from '../hooks/useCommandPalette';
import { ResultRow } from './ResultRow';

export interface CommandPaletteLabels {
  placeholder: string;
  empty: string;
  close: string;
  resultsLabel: string;
  allTracks: string;
  allLevels: string;
  diagramsOnly: string;
  savedFlashcards?: string;
  savedQuestions?: string;
  recentSearches: string;
  clearRecent: string;
  quickJumps: string;
  resultsCount: string;
  navigateHint: string;
  openHint: string;
  closeHint: string;
  levelNames: {
    junior: string;
    mid: string;
    senior: string;
  };
  trackNames?: {
    frontend: string;
    backend: string;
    devops: string;
  };
  flashcardsLabel?: string;
}

interface CommandPaletteProps {
  locale: Locale;
  labels: CommandPaletteLabels;
  onClose: () => void;
}

const TRACK_FILTER_VALUES: SearchTrackFilter[] = ['all', 'frontend', 'backend', 'devops'];

const LEVEL_OPTIONS: SearchLevelFilter[] = ['all', 'junior', 'mid', 'senior'];

export default function CommandPalette({ locale, labels, onClose }: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    query,
    trackFilter,
    levelFilter,
    diagramsOnly,
    hasActiveFilters,
    recentSearches,
    results,
    safeActiveIndex,
    setActiveIndex,
    handleQueryChange,
    handleTrackChange,
    handleLevelChange,
    toggleDiagramsOnly,
    selectRecent,
    clearRecents,
    navigateTo,
    navigateToPath,
  } = useCommandPalette({ locale, inputRef, onClose });

  const trackLabels: Record<Exclude<SearchTrackFilter, 'all'>, string> = {
    frontend: labels.trackNames?.frontend ?? 'Frontend',
    backend: labels.trackNames?.backend ?? 'Backend',
    devops: labels.trackNames?.devops ?? 'DevOps',
  };
  const flashcardsText = labels.flashcardsLabel ?? 'Flashcards';

  const showDiscovery = query.trim().length === 0 && !hasActiveFilters;

  return (
    <Dialog open onOpenChange={(nextOpen) => (!nextOpen ? onClose() : undefined)}>
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <DialogTitle className="sr-only">{labels.resultsLabel}</DialogTitle>

        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            autoFocus
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={labels.placeholder}
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <Button variant="ghost" size="xs" onClick={onClose} aria-label={labels.close}>
            <Kbd>ESC</Kbd>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card/60 px-3 py-2">
          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label={labels.allTracks}
          >
            {TRACK_FILTER_VALUES.map((value) => {
              const active = trackFilter === value;
              const text = value === 'all' ? labels.allTracks : trackLabels[value];
              return (
                <Button
                  key={value}
                  variant={active ? 'default' : 'ghost'}
                  size="xs"
                  aria-pressed={active}
                  onClick={() => handleTrackChange(value)}
                  className="rounded-full"
                >
                  {text}
                </Button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {LEVEL_OPTIONS.map((lvl) => {
              const active = levelFilter === lvl;
              const text = lvl === 'all' ? labels.allLevels : labels.levelNames[lvl];
              return (
                <Button
                  key={lvl}
                  variant={active ? 'secondary' : 'ghost'}
                  size="xs"
                  aria-pressed={active}
                  onClick={() => handleLevelChange(lvl)}
                >
                  {text}
                </Button>
              );
            })}
            <Button
              variant={diagramsOnly ? 'secondary' : 'outline'}
              size="xs"
              aria-pressed={diagramsOnly}
              onClick={toggleDiagramsOnly}
              className={diagramsOnly ? 'border-(--brand)/40 bg-(--brand-soft) text-brand' : ''}
            >
              {labels.diagramsOnly}
            </Button>
          </div>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {showDiscovery && recentSearches.length > 0 ? (
            <div className="mb-3 space-y-1.5 border-b border-border px-1 pb-3">
              <div className="flex items-center justify-between px-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.66rem] uppercase tracking-[0.04em] text-muted-foreground">
                  <Clock className="size-3" aria-hidden="true" />
                  <span>{labels.recentSearches}</span>
                </span>
                <Button variant="ghost" size="xs" onClick={clearRecents}>
                  <Trash2 className="size-3" aria-hidden="true" />
                  <span>{labels.clearRecent}</span>
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5 px-2">
                {recentSearches.map((item) => (
                  <Button key={item} variant="outline" size="xs" onClick={() => selectRecent(item)}>
                    {item}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}

          {showDiscovery ? (
            <div className="mb-2 space-y-1.5 border-b border-border px-1 pb-2.5">
              <p className="px-2 font-mono text-[0.66rem] uppercase tracking-[0.04em] text-muted-foreground">
                {labels.quickJumps}
              </p>
              <div className="flex flex-wrap gap-1.5 px-2">
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => navigateToPath(`/${locale}/frontend`)}
                >
                  <span>{trackLabels.frontend}</span>
                  <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => navigateToPath(`/${locale}/backend`)}
                >
                  <span>{trackLabels.backend}</span>
                  <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => navigateToPath(`/${locale}/devops`)}
                >
                  <span>{trackLabels.devops}</span>
                  <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => navigateToPath(`/${locale}/flashcards`)}
                >
                  <span>{flashcardsText}</span>
                  <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
                </Button>
                {labels.savedQuestions ? (
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => navigateToPath(`/${locale}/saved`)}
                  >
                    <Bookmark className="size-3 text-brand" aria-hidden="true" />
                    <span>{labels.savedQuestions}</span>
                    <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
                  </Button>
                ) : null}
                {labels.savedFlashcards ? (
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => navigateToPath(`/${locale}/flashcards?saved=1`)}
                  >
                    <Bookmark className="size-3 text-brand" aria-hidden="true" />
                    <span>{labels.savedFlashcards}</span>
                    <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}

          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-muted-foreground">{labels.empty}</p>
          ) : (
            <div className="space-y-1">
              <p className="px-3 py-1 font-mono text-[0.65rem] text-muted-foreground">
                {results.length} {labels.resultsCount}
              </p>
              <ul role="listbox" aria-label={labels.resultsLabel} className="space-y-0.5">
                {results.map((entry, idx) => (
                  <ResultRow
                    key={entry.id}
                    entry={entry}
                    locale={locale}
                    query={query}
                    diagramLabel={labels.diagramsOnly}
                    isActive={idx === safeActiveIndex}
                    onSelect={() => navigateTo(entry)}
                    onHover={() => setActiveIndex(idx)}
                  />
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card/60 px-4 py-2 font-mono text-[0.65rem] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              <span>{labels.navigateHint}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd>↵</Kbd>
              <span>{labels.openHint}</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <Kbd>ESC</Kbd>
            <span>{labels.closeHint}</span>
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
