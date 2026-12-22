'use client';

import { Bookmark, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { FlashcardFilterState, FlashcardLabels } from '../types/flashcards';

interface FilterOption {
  value: string;
  label: string;
}

interface FlashcardFiltersProps {
  filters: FlashcardFilterState;
  hasActiveFilters: boolean;
  totalSavedCount: number;
  trackOptions: FilterOption[];
  categoryOptions: FilterOption[];
  labels: FlashcardLabels;
  onChange: (next: FlashcardFilterState) => void;
  onReset: () => void;
}

export function FlashcardFilters({
  filters,
  hasActiveFilters,
  totalSavedCount,
  trackOptions,
  categoryOptions,
  labels,
  onChange,
  onReset,
}: FlashcardFiltersProps) {
  const trackLabelMap = new Map<string, string>([
    ['all', labels.trackAll],
    ...trackOptions.map((o): [string, string] => [o.value, o.label]),
  ]);
  const categoryLabelMap = new Map<string, string>([
    ['all', labels.categoryAll],
    ...categoryOptions.map((o): [string, string] => [o.value, o.label]),
  ]);
  const levelLabelMap = new Map<string, string>([
    ['all', labels.levelAll],
    ['junior', labels.levelNames.junior],
    ['mid', labels.levelNames.mid],
    ['senior', labels.levelNames.senior],
  ]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={filters.track}
        onValueChange={(value) => onChange({ ...filters, track: value ?? 'all', category: 'all' })}
      >
        <SelectTrigger aria-label={labels.trackAll} className="h-8 min-w-32 bg-card text-xs">
          <SelectValue>{trackLabelMap.get(filters.track) ?? labels.trackAll}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{labels.trackAll}</SelectItem>
          {trackOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.category}
        onValueChange={(value) => onChange({ ...filters, category: value ?? 'all' })}
      >
        <SelectTrigger aria-label={labels.categoryAll} className="h-8 min-w-36 bg-card text-xs">
          <SelectValue>{categoryLabelMap.get(filters.category) ?? labels.categoryAll}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{labels.categoryAll}</SelectItem>
          {categoryOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.level}
        onValueChange={(value) =>
          onChange({ ...filters, level: (value ?? 'all') as FlashcardFilterState['level'] })
        }
      >
        <SelectTrigger aria-label={labels.levelAll} className="h-8 min-w-28 bg-card text-xs">
          <SelectValue>{levelLabelMap.get(filters.level) ?? labels.levelAll}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{labels.levelAll}</SelectItem>
          <SelectItem value="junior">{labels.levelNames.junior}</SelectItem>
          <SelectItem value="mid">{labels.levelNames.mid}</SelectItem>
          <SelectItem value="senior">{labels.levelNames.senior}</SelectItem>
        </SelectContent>
      </Select>

      <Button
        type="button"
        variant={filters.unlearnedOnly ? 'pill' : 'outline'}
        size="sm"
        aria-pressed={filters.unlearnedOnly}
        onClick={() => onChange({ ...filters, unlearnedOnly: !filters.unlearnedOnly })}
        className="rounded-full font-mono text-[0.7rem]"
      >
        {labels.unlearnedOnly}
      </Button>

      <Button
        type="button"
        variant={filters.savedOnly ? 'pill' : 'outline'}
        size="sm"
        aria-pressed={filters.savedOnly}
        onClick={() => onChange({ ...filters, savedOnly: !filters.savedOnly })}
        className="rounded-full font-mono text-[0.7rem]"
      >
        <Bookmark
          className={`size-3 ${filters.savedOnly ? 'fill-current' : ''}`}
          aria-hidden="true"
        />
        <span>{labels.savedOnly}</span>
        {totalSavedCount > 0 ? (
          <span className={filters.savedOnly ? 'opacity-80' : 'text-(--muted-subtle)'}>
            {totalSavedCount}
          </span>
        ) : null}
      </Button>

      {hasActiveFilters ? (
        <Button type="button" variant="ghost" size="sm" onClick={onReset} className="text-xs">
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>{labels.resetFilters}</span>
        </Button>
      ) : null}
    </div>
  );
}
