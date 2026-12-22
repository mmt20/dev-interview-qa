'use client';

import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useCategoryFilter, type TrackCategoryCardItem } from '../hooks/useCategoryFilter';

interface TrackCategoryGridProps {
  items: TrackCategoryCardItem[];
  learned?: Record<string, boolean>;
  searchPlaceholder: string;
  searchAriaLabel: string;
  allLabel: string;
  withDiagramsLabel: string;
  incompleteLabel: string;
  showingLabel: string;
  emptyLabel: string;
  resetLabel: string;
  completedLabel: string;
  questionsLabel: string;
  comingSoonLabel: string;
  diagramsLabel: string;
  diagramSingularLabel: string;
  levelShortLabels?: { junior: string; mid: string; senior: string };
}

const EMPTY_LEARNED: Record<string, boolean> = {};
const DEFAULT_LEVEL_SHORT = { junior: 'J', mid: 'M', senior: 'S' };

export function TrackCategoryGrid({
  items,
  learned = EMPTY_LEARNED,
  searchPlaceholder,
  searchAriaLabel,
  allLabel,
  withDiagramsLabel,
  incompleteLabel,
  showingLabel,
  emptyLabel,
  resetLabel,
  completedLabel,
  questionsLabel,
  comingSoonLabel,
  diagramsLabel,
  diagramSingularLabel,
  levelShortLabels = DEFAULT_LEVEL_SHORT,
}: TrackCategoryGridProps) {
  const {
    query,
    setQuery,
    diagramsOnly,
    setDiagramsOnly,
    incompleteOnly,
    setIncompleteOnly,
    diagramCategoryCount,
    incompleteCategoryCount,
    filtered,
    resetFilters,
  } = useCategoryFilter(items, learned);

  const isAllActive = !diagramsOnly && !incompleteOnly;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchAriaLabel}
            className="ps-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={isAllActive ? 'pill' : 'outline'}
            size="sm"
            aria-pressed={isAllActive}
            onClick={() => {
              setDiagramsOnly(false);
              setIncompleteOnly(false);
            }}
            className="rounded-full font-mono text-[0.7rem]"
          >
            <span>{allLabel}</span>
            <span className={isAllActive ? 'opacity-80' : 'text-(--muted-subtle)'}>
              {items.length}
            </span>
          </Button>
          <Button
            type="button"
            variant={diagramsOnly ? 'pill' : 'outline'}
            size="sm"
            aria-pressed={diagramsOnly}
            onClick={() => setDiagramsOnly((prev) => !prev)}
            className="rounded-full font-mono text-[0.7rem]"
          >
            <span>{withDiagramsLabel}</span>
            <span className={diagramsOnly ? 'opacity-80' : 'text-(--muted-subtle)'}>
              {diagramCategoryCount}
            </span>
          </Button>
          <Button
            type="button"
            variant={incompleteOnly ? 'pill' : 'outline'}
            size="sm"
            aria-pressed={incompleteOnly}
            onClick={() => setIncompleteOnly((prev) => !prev)}
            className="rounded-full font-mono text-[0.7rem]"
          >
            <span>{incompleteLabel}</span>
            <span className={incompleteOnly ? 'opacity-80' : 'text-(--muted-subtle)'}>
              {incompleteCategoryCount}
            </span>
          </Button>
          <span className="ms-1 font-mono text-[0.7rem] text-muted-foreground">
            {showingLabel} {filtered.length}/{items.length}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-start gap-3 p-6 text-sm text-muted-foreground">
          <p>{emptyLabel}</p>
          <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
            {resetLabel}
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cat) => {
            const done = cat.questionIds.filter((id) => learned[id] === true).length;
            const pct = cat.questionCount > 0 ? Math.round((done / cat.questionCount) * 100) : 0;
            const isComplete = cat.questionCount > 0 && done === cat.questionCount;
            const diagramText = cat.diagramCount === 1 ? diagramSingularLabel : diagramsLabel;

            return (
              <Link
                key={cat.slug}
                href={cat.href}
                className="group flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-(--border-strong) hover:bg-secondary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[0.68rem] text-muted-foreground">
                      {String(cat.orderIndex).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isComplete ? (
                        <CheckCircle2
                          className="size-3.5 shrink-0 text-brand"
                          aria-label={completedLabel}
                        />
                      ) : null}
                      {cat.diagramCount > 0 ? (
                        <Badge variant="brand" className="text-[0.62rem]">
                          {cat.diagramCount} {diagramText}
                        </Badge>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-semibold tracking-[-0.02em] text-foreground transition-colors group-hover:text-brand">
                        {cat.title}
                      </h2>
                      <ArrowRight
                        className="mt-1 size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                    {cat.previewTitles.length > 0 ? (
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        <bdi lang={cat.contentLocale}>{cat.previewTitles.join(' · ')}</bdi>
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-3 border-t border-border pt-3">
                  {cat.questionCount > 0 ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[0.68rem] text-muted-foreground">
                        <span>
                          <span dir="ltr">
                            {done} / {cat.questionCount}
                          </span>{' '}
                          {completedLabel}
                        </span>
                        <span dir="ltr">{pct}%</span>
                      </div>
                      <Progress
                        value={pct}
                        aria-label={`${cat.title}: ${done}/${cat.questionCount} ${completedLabel}`}
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.68rem] text-muted-foreground">
                    <span>
                      {cat.questionCount > 0
                        ? `${cat.questionCount} ${questionsLabel}`
                        : comingSoonLabel}
                    </span>
                    {cat.questionCount > 0 ? (
                      <span>
                        {levelShortLabels.junior}:{cat.levels.junior} · {levelShortLabels.mid}:
                        {cat.levels.mid} · {levelShortLabels.senior}:{cat.levels.senior}
                      </span>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
