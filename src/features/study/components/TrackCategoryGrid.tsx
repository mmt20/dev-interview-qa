'use client';

import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useCategoryFilter, type TrackCategoryCardItem } from '../hooks/useCategoryFilter';

export interface TrackCategoryGridLabels {
  searchPlaceholder: string;
  searchAriaLabel: string;
  all: string;
  withDiagrams: string;
  incomplete: string;
  showing: string;
  empty: string;
  reset: string;
  completed: string;
  questions: string;
  comingSoon: string;
  diagrams: string;
  diagramSingular: string;
  levelShort?: { junior: string; mid: string; senior: string };
}

interface TrackCategoryGridProps {
  items: TrackCategoryCardItem[];
  labels: TrackCategoryGridLabels;
  learned?: Record<string, boolean>;
}

const EMPTY_LEARNED: Record<string, boolean> = {};
const DEFAULT_LEVEL_SHORT = { junior: 'J', mid: 'M', senior: 'S' };

export function TrackCategoryGrid({
  items,
  labels,
  learned = EMPTY_LEARNED,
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
  const levelShort = labels.levelShort ?? DEFAULT_LEVEL_SHORT;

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
            placeholder={labels.searchPlaceholder}
            aria-label={labels.searchAriaLabel}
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
            <span>{labels.all}</span>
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
            <span>{labels.withDiagrams}</span>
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
            <span>{labels.incomplete}</span>
            <span className={incompleteOnly ? 'opacity-80' : 'text-(--muted-subtle)'}>
              {incompleteCategoryCount}
            </span>
          </Button>
          <span className="ms-1 font-mono text-[0.7rem] text-muted-foreground">
            {labels.showing} {filtered.length}/{items.length}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-start gap-3 p-6 text-sm text-muted-foreground">
          <p>{labels.empty}</p>
          <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
            {labels.reset}
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cat) => {
            const done = cat.questionIds.filter((id) => learned[id] === true).length;
            const pct = cat.questionCount > 0 ? Math.round((done / cat.questionCount) * 100) : 0;
            const isComplete = cat.questionCount > 0 && done === cat.questionCount;
            const diagramText = cat.diagramCount === 1 ? labels.diagramSingular : labels.diagrams;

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
                          aria-label={labels.completed}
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
                          {labels.completed}
                        </span>
                        <span dir="ltr">{pct}%</span>
                      </div>
                      <Progress
                        value={pct}
                        aria-label={`${cat.title}: ${done}/${cat.questionCount} ${labels.completed}`}
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.68rem] text-muted-foreground">
                    <span>
                      {cat.questionCount > 0
                        ? `${cat.questionCount} ${labels.questions}`
                        : labels.comingSoon}
                    </span>
                    {cat.questionCount > 0 ? (
                      <span>
                        {levelShort.junior}:{cat.levels.junior} · {levelShort.mid}:{cat.levels.mid}{' '}
                        · {levelShort.senior}:{cat.levels.senior}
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
