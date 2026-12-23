'use client';

import { Bookmark, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { Locale } from '@/config/locales';
import { LEVEL_FILTER_OPTIONS, useLevelFilter } from '../hooks/useLevelFilter';
import { QuestionRowItem, type QuestionRowBase, type QuestionRowLabels } from './QuestionRowItem';

export interface CategoryQuestionRow extends QuestionRowBase {
  orderIndex: number;
  track: string;
  category: string;
  slug: string;
}

export interface CategoryQuestionListLabels extends QuestionRowLabels {
  allLevels: string;
  unlearnedOnly: string;
  savedOnly?: string;
  showing: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  emptyFiltered: string;
  resetFilters: string;
}

interface CategoryQuestionListProps {
  items: CategoryQuestionRow[];
  locale: Locale;
  labels: CategoryQuestionListLabels;
  learned?: Record<string, boolean>;
  bookmarks?: Record<string, boolean>;
  onToggleLearned?: (questionId: string) => void;
  onToggleBookmark?: (questionId: string) => void;
}

const EMPTY_RECORD: Record<string, boolean> = {};

export function CategoryQuestionList({
  items,
  locale,
  labels,
  learned = EMPTY_RECORD,
  bookmarks = EMPTY_RECORD,
  onToggleLearned,
  onToggleBookmark,
}: CategoryQuestionListProps) {
  const {
    selectedLevel,
    setSelectedLevel,
    unlearnedOnly,
    setUnlearnedOnly,
    savedOnly,
    setSavedOnly,
    savedCount,
    searchQuery,
    setSearchQuery,
    resetFilters,
    counts,
    filtered,
  } = useLevelFilter(items, learned, bookmarks);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            aria-label={labels.searchAriaLabel}
            className="ps-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={labels.allLevels}>
            {LEVEL_FILTER_OPTIONS.map((lvl) => {
              const isActive = selectedLevel === lvl;
              const count = counts[lvl];
              const label = lvl === 'all' ? labels.allLevels : labels.levels[lvl];
              return (
                <Button
                  key={lvl}
                  type="button"
                  variant={isActive ? 'pill' : 'outline'}
                  size="sm"
                  disabled={lvl !== 'all' && count === 0}
                  onClick={() => setSelectedLevel(lvl)}
                  aria-pressed={isActive}
                  className="rounded-full font-mono text-[0.7rem]"
                >
                  <span>{label}</span>
                  <span className={isActive ? 'opacity-80' : 'text-(--muted-subtle)'}>{count}</span>
                </Button>
              );
            })}
          </div>

          <Button
            type="button"
            variant={unlearnedOnly ? 'pill' : 'outline'}
            size="sm"
            aria-pressed={unlearnedOnly}
            onClick={() => setUnlearnedOnly(!unlearnedOnly)}
            className="rounded-full font-mono text-[0.7rem]"
          >
            {labels.unlearnedOnly}
          </Button>

          {labels.savedOnly ? (
            <Button
              type="button"
              variant={savedOnly ? 'pill' : 'outline'}
              size="sm"
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly(!savedOnly)}
              className="rounded-full font-mono text-[0.7rem]"
            >
              <Bookmark
                className={`size-3 ${savedOnly ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{labels.savedOnly}</span>
              {savedCount > 0 ? (
                <span className={savedOnly ? 'opacity-80' : 'text-(--muted-subtle)'}>
                  {savedCount}
                </span>
              ) : null}
            </Button>
          ) : null}

          <span className="ms-1 font-mono text-[0.7rem] text-muted-foreground">
            {labels.showing} {filtered.length}/{items.length}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-start gap-3 p-6 text-sm text-muted-foreground">
          <p>{labels.emptyFiltered}</p>
          <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
            {labels.resetFilters}
          </Button>
        </Card>
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {filtered.map((q) => (
            <QuestionRowItem
              key={q.id}
              item={q}
              orderIndex={q.orderIndex}
              href={`/${locale}/${q.track}/${q.category}/${q.slug}`}
              isLearned={learned[q.id] === true}
              isSaved={bookmarks[q.id] === true}
              labels={labels}
              onToggleLearned={onToggleLearned}
              onToggleBookmark={onToggleBookmark}
            />
          ))}
        </ol>
      )}
    </div>
  );
}
