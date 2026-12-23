'use client';

import { Search } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/kbd';
import type { Locale } from '@/config/locales';
import { useCommandPalette, type SearchTrackFilter } from '../hooks/useCommandPalette';
import { CommandPaletteDiscovery } from './CommandPaletteDiscovery';
import { CommandPaletteFilters } from './CommandPaletteFilters';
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

        <CommandPaletteFilters
          trackFilter={trackFilter}
          levelFilter={levelFilter}
          diagramsOnly={diagramsOnly}
          allTracksLabel={labels.allTracks}
          allLevelsLabel={labels.allLevels}
          diagramsOnlyLabel={labels.diagramsOnly}
          trackLabels={trackLabels}
          levelNames={labels.levelNames}
          onTrackChange={handleTrackChange}
          onLevelChange={handleLevelChange}
          onToggleDiagramsOnly={toggleDiagramsOnly}
        />

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {showDiscovery ? (
            <CommandPaletteDiscovery
              locale={locale}
              recentSearches={recentSearches}
              recentSearchesLabel={labels.recentSearches}
              clearRecentLabel={labels.clearRecent}
              quickJumpsLabel={labels.quickJumps}
              trackLabels={trackLabels}
              flashcardsLabel={flashcardsText}
              savedQuestionsLabel={labels.savedQuestions}
              savedFlashcardsLabel={labels.savedFlashcards}
              onSelectRecent={selectRecent}
              onClearRecents={clearRecents}
              onNavigateToPath={navigateToPath}
            />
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
