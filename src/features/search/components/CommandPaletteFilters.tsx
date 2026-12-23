'use client';

import { Button } from '@/components/ui/button';
import type { SearchLevelFilter, SearchTrackFilter } from '../hooks/useCommandPalette';

const TRACK_FILTER_VALUES: SearchTrackFilter[] = ['all', 'frontend', 'backend', 'devops'];
const LEVEL_OPTIONS: SearchLevelFilter[] = ['all', 'junior', 'mid', 'senior'];

interface CommandPaletteFiltersProps {
  trackFilter: SearchTrackFilter;
  levelFilter: SearchLevelFilter;
  diagramsOnly: boolean;
  allTracksLabel: string;
  allLevelsLabel: string;
  diagramsOnlyLabel: string;
  trackLabels: Record<Exclude<SearchTrackFilter, 'all'>, string>;
  levelNames: Record<Exclude<SearchLevelFilter, 'all'>, string>;
  onTrackChange: (track: SearchTrackFilter) => void;
  onLevelChange: (level: SearchLevelFilter) => void;
  onToggleDiagramsOnly: () => void;
}

export function CommandPaletteFilters({
  trackFilter,
  levelFilter,
  diagramsOnly,
  allTracksLabel,
  allLevelsLabel,
  diagramsOnlyLabel,
  trackLabels,
  levelNames,
  onTrackChange,
  onLevelChange,
  onToggleDiagramsOnly,
}: CommandPaletteFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card/60 px-3 py-2">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label={allTracksLabel}>
        {TRACK_FILTER_VALUES.map((value) => {
          const active = trackFilter === value;
          const text = value === 'all' ? allTracksLabel : trackLabels[value];
          return (
            <Button
              key={value}
              variant={active ? 'default' : 'ghost'}
              size="xs"
              aria-pressed={active}
              onClick={() => onTrackChange(value)}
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
          const text = lvl === 'all' ? allLevelsLabel : levelNames[lvl];
          return (
            <Button
              key={lvl}
              variant={active ? 'secondary' : 'ghost'}
              size="xs"
              aria-pressed={active}
              onClick={() => onLevelChange(lvl)}
            >
              {text}
            </Button>
          );
        })}
        <Button
          variant={diagramsOnly ? 'secondary' : 'outline'}
          size="xs"
          aria-pressed={diagramsOnly}
          onClick={onToggleDiagramsOnly}
          className={diagramsOnly ? 'border-(--brand)/40 bg-(--brand-soft) text-brand' : ''}
        >
          {diagramsOnlyLabel}
        </Button>
      </div>
    </div>
  );
}
