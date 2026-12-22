'use client';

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
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <select
        aria-label={labels.trackAll}
        value={filters.track}
        onChange={(e) => onChange({ ...filters, track: e.target.value, category: 'all' })}
        className="rounded-md border border-(--border-strong) bg-(--surface) px-3 py-1.5 text-xs text-(--ink)"
      >
        <option value="all">{labels.trackAll}</option>
        {trackOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        aria-label={labels.categoryAll}
        value={filters.category}
        onChange={(e) => onChange({ ...filters, category: e.target.value })}
        className="rounded-md border border-(--border-strong) bg-(--surface) px-3 py-1.5 text-xs text-(--ink)"
      >
        <option value="all">{labels.categoryAll}</option>
        {categoryOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        aria-label={labels.levelAll}
        value={filters.level}
        onChange={(e) => onChange({ ...filters, level: e.target.value })}
        className="rounded-md border border-(--border-strong) bg-(--surface) px-3 py-1.5 text-xs text-(--ink)"
      >
        <option value="all">{labels.levelAll}</option>
        <option value="junior">{labels.levelNames.junior}</option>
        <option value="mid">{labels.levelNames.mid}</option>
        <option value="senior">{labels.levelNames.senior}</option>
      </select>

      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-(--border) px-3 py-1.5 text-xs text-(--ink-secondary)">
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
