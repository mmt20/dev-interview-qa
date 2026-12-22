'use client';

import { CheckCircle2, Circle, Search } from 'lucide-react';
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
}

interface CategoryQuestionListProps {
  items: CategoryQuestionRow[];
  locale: Locale;
  allLevelsLabel: string;
  unlearnedOnlyLabel: string;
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
  learned?: Record<string, boolean>;
  onToggleLearned?: (questionId: string) => void;
}

const EMPTY_LEARNED: Record<string, boolean> = {};

export function CategoryQuestionList({
  items,
  locale,
  allLevelsLabel,
  unlearnedOnlyLabel,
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
  learned = EMPTY_LEARNED,
  onToggleLearned,
}: CategoryQuestionListProps) {
  const {
    selectedLevel,
    setSelectedLevel,
    unlearnedOnly,
    setUnlearnedOnly,
    searchQuery,
    setSearchQuery,
    resetFilters,
    counts,
    filtered,
  } = useLevelFilter(items, learned);

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="relative">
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

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={allLevelsLabel}>
            {LEVEL_FILTER_OPTIONS.map((lvl) => {
              const isActive = selectedLevel === lvl;
              const label = lvl === 'all' ? allLevelsLabel : levelLabels[lvl];
              return (
                <Button
                  key={lvl}
                  variant={isActive ? 'pill' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedLevel(lvl)}
                  aria-pressed={isActive}
                  className="rounded-full font-mono text-[0.7rem]"
                >
                  <span>{label}</span>
                  <span className={isActive ? 'opacity-80' : 'text-(--muted-subtle)'}>
                    {counts[lvl]}
                  </span>
                </Button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-(--border-strong) hover:text-foreground">
              <input
                type="checkbox"
                checked={unlearnedOnly}
                onChange={(e) => setUnlearnedOnly(e.target.checked)}
              />
              <span>{unlearnedOnlyLabel}</span>
            </label>
            <span className="font-mono text-[0.7rem] text-muted-foreground">
              {showingLabel} {filtered.length}/{items.length}
            </span>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-start gap-3 p-6 text-sm text-muted-foreground">
          <p>{emptyFilteredLabel}</p>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            {resetFiltersLabel}
          </Button>
        </Card>
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {filtered.map((q) => {
            const isLearned = learned[q.id] === true;
            const toggleLabel = isLearned
              ? `${unmarkLearnedActionLabel}: ${q.title}`
              : `${markLearnedActionLabel}: ${q.title}`;
            return (
              <li
                key={q.id}
                className="question-list-item flex items-start gap-3 p-4 transition-colors hover:bg-secondary/60 sm:p-5"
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
                </div>

                <Link
                  href={`/${locale}/${q.track}/${q.category}/${q.slug}`}
                  className="group min-w-0 flex-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[0.98rem] font-semibold tracking-[-0.02em] text-foreground transition-colors group-hover:text-brand">
                      {q.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5">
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
                      <LevelBadge level={q.level} label={levelLabels[q.level]} />
                    </div>
                  </div>
                  <p
                    lang={q.contentLocale}
                    dir={q.contentDir}
                    className="mt-1.5 line-clamp-2 text-sm text-muted-foreground"
                  >
                    {q.summary}
                  </p>
                  {q.tags.length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {q.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[0.62rem]">
                          {tag}
                        </Badge>
                      ))}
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
