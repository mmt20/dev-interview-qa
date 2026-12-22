'use client';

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
  trackOptions: FilterOption[];
  categoryOptions: FilterOption[];
  labels: FlashcardLabels;
  onChange: (next: FlashcardFilterState) => void;
}

export function FlashcardFilters({
  filters,
  trackOptions,
  categoryOptions,
  labels,
  onChange,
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
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <Select
        value={filters.track}
        onValueChange={(value) => onChange({ ...filters, track: value ?? 'all', category: 'all' })}
      >
        <SelectTrigger aria-label={labels.trackAll} className="min-w-36 bg-card text-xs">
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
        <SelectTrigger aria-label={labels.categoryAll} className="min-w-40 bg-card text-xs">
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
        <SelectTrigger aria-label={labels.levelAll} className="min-w-32 bg-card text-xs">
          <SelectValue>{levelLabelMap.get(filters.level) ?? labels.levelAll}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{labels.levelAll}</SelectItem>
          <SelectItem value="junior">{labels.levelNames.junior}</SelectItem>
          <SelectItem value="mid">{labels.levelNames.mid}</SelectItem>
          <SelectItem value="senior">{labels.levelNames.senior}</SelectItem>
        </SelectContent>
      </Select>

      <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs text-muted-foreground transition-colors hover:border-(--border-strong) hover:text-foreground">
        <input
          type="checkbox"
          checked={filters.unlearnedOnly}
          onChange={(e) => onChange({ ...filters, unlearnedOnly: e.target.checked })}
        />
        <span>{labels.unlearnedOnly}</span>
      </label>
    </div>
  );
}
