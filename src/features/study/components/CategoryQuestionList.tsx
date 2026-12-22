'use client';

import { ArrowRight, Bookmark, CheckCircle2, Circle, Clock, Search } from 'lucide-react';
import Link from 'next/link';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { Locale } from '@/config/locales';
import type { DifficultyLevel } from '@/types/content';
import { LEVEL_FILTER_OPTIONS, useLevelFilter } from '../hooks/useLevelFilter';

export interface CategoryQuestionRow {
  id: string;
  orderIndex: number;
  track: string;
  category: string;
  slug: string;
  level: DifficultyLevel;
  title: string;
  summary: string;
  tags: string[];
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
  hasDiagram: boolean;
  showUntranslatedBadge: boolean;
  readMinutes?: number;
}

interface CategoryQuestionListProps {
  items: CategoryQuestionRow[];
  locale: Locale;
  allLevelsLabel: string;
  unlearnedOnlyLabel: string;
  savedOnlyLabel?: string;
  saveActionLabel?: string;
  unsaveActionLabel?: string;
  learnedBadgeLabel: string;
  showingLabel: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  emptyFilteredLabel: string;
  resetFiltersLabel: string;
  markLearnedActionLabel: string;
  unmarkLearnedActionLabel: string;
  levelLabels: Record<DifficultyLevel, string>;
  diagramBadge: string;
  untranslatedBadge: string;
  minReadLabel?: string;
  learned?: Record<string, boolean>;
  bookmarks?: Record<string, boolean>;
  onToggleLearned?: (questionId: string) => void;
  onToggleBookmark?: (questionId: string) => void;
}

const EMPTY_RECORD: Record<string, boolean> = {};

export function CategoryQuestionList({
  items,
  locale,
  allLevelsLabel,
  unlearnedOnlyLabel,
  savedOnlyLabel,
  saveActionLabel = 'Save for review',
  unsaveActionLabel = 'Remove from saved',
  learnedBadgeLabel,
  showingLabel,
  searchPlaceholder,
  searchAriaLabel,
  emptyFilteredLabel,
  resetFiltersLabel,
  markLearnedActionLabel,
  unmarkLearnedActionLabel,
  levelLabels,
  diagramBadge,
  untranslatedBadge,
  minReadLabel = 'min read',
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
            placeholder={searchPlaceholder}
            aria-label={searchAriaLabel}
            className="ps-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={allLevelsLabel}>
            {LEVEL_FILTER_OPTIONS.map((lvl) => {
              const isActive = selectedLevel === lvl;
              const count = counts[lvl];
              const label = lvl === 'all' ? allLevelsLabel : levelLabels[lvl];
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
            {unlearnedOnlyLabel}
          </Button>

          {savedOnlyLabel ? (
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
              <span>{savedOnlyLabel}</span>
              {savedCount > 0 ? (
                <span className={savedOnly ? 'opacity-80' : 'text-(--muted-subtle)'}>
                  {savedCount}
                </span>
              ) : null}
            </Button>
          ) : null}

          <span className="ms-1 font-mono text-[0.7rem] text-muted-foreground">
            {showingLabel} {filtered.length}/{items.length}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-start gap-3 p-6 text-sm text-muted-foreground">
          <p>{emptyFilteredLabel}</p>
          <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
            {resetFiltersLabel}
          </Button>
        </Card>
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {filtered.map((q) => {
            const isLearned = learned[q.id] === true;
            const isSaved = bookmarks[q.id] === true;
            const toggleLabel = isLearned
              ? `${unmarkLearnedActionLabel}: ${q.title}`
              : `${markLearnedActionLabel}: ${q.title}`;
            const bookmarkLabel = isSaved
              ? `${unsaveActionLabel}: ${q.title}`
              : `${saveActionLabel}: ${q.title}`;
            const displayTags = q.tags.filter((tag) => tag.toLowerCase() !== q.level).slice(0, 3);

            return (
              <li
                key={q.id}
                className={`question-list-item flex items-start gap-3 p-4 transition-colors hover:bg-secondary/60 sm:p-5 ${
                  isLearned ? 'bg-secondary/20' : ''
                }`}
              >
                <div className="flex shrink-0 items-center gap-2 pt-0.5">
                  <span className="w-6 font-mono text-[0.7rem] text-muted-foreground">
                    {String(q.orderIndex).padStart(2, '0')}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-pressed={isLearned}
                    aria-label={toggleLabel}
                    title={isLearned ? learnedBadgeLabel : markLearnedActionLabel}
                    onClick={() => onToggleLearned?.(q.id)}
                    className={
                      isLearned
                        ? 'text-brand hover:text-brand'
                        : 'text-muted-foreground hover:text-foreground'
                    }
                  >
                    {isLearned ? (
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                    ) : (
                      <Circle className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                  {onToggleBookmark ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-pressed={isSaved}
                      aria-label={bookmarkLabel}
                      title={isSaved ? unsaveActionLabel : saveActionLabel}
                      onClick={() => onToggleBookmark(q.id)}
                      className={
                        isSaved
                          ? 'text-brand hover:text-brand'
                          : 'text-muted-foreground hover:text-foreground'
                      }
                    >
                      <Bookmark
                        className={`size-3.5 ${isSaved ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </Button>
                  ) : null}
                </div>

                <Link
                  href={`/${locale}/${q.track}/${q.category}/${q.slug}`}
                  className="group min-w-0 flex-1"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2
                      className={`min-w-0 flex-1 text-[0.98rem] font-semibold tracking-tight transition-colors group-hover:text-brand ${
                        isLearned ? 'text-muted-foreground' : 'text-foreground'
                      }`}
                    >
                      <bdi lang={q.contentLocale}>{q.title}</bdi>
                    </h2>
                    <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                      <LevelBadge level={q.level} label={levelLabels[q.level]} />
                      <ArrowRight
                        className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-brand group-hover:opacity-100 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                    <bdi lang={q.contentLocale}>{q.summary}</bdi>
                  </p>
                  {q.readMinutes ||
                  q.hasDiagram ||
                  q.showUntranslatedBadge ||
                  displayTags.length > 0 ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {q.readMinutes ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[0.68rem] text-muted-foreground">
                          <Clock className="size-3" aria-hidden="true" />
                          <span>
                            {q.readMinutes} {minReadLabel}
                          </span>
                        </span>
                      ) : null}
                      {q.hasDiagram ? (
                        <Badge variant="brand" className="text-[0.64rem]">
                          {diagramBadge}
                        </Badge>
                      ) : null}
                      {q.showUntranslatedBadge ? (
                        <Badge variant="outline" className="text-[0.64rem]">
                          {untranslatedBadge}
                        </Badge>
                      ) : null}
                      {displayTags.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {displayTags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-[0.62rem]">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
