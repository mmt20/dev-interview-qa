'use client';

import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { DifficultyLevel } from '@/types/content';
import { LEVEL_FILTER_OPTIONS, useLevelFilter } from '../hooks/useLevelFilter';

export interface CategorySidebarItem {
  id: string;
  orderIndex: number;
  level: DifficultyLevel;
  href: string;
  title: string;
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
}

interface CategorySidebarListProps {
  items: CategorySidebarItem[];
  currentQuestionId: string;
  categoryTitle: string;
  categoryHref: string;
  navLabel: string;
  learnedLabel: string;
  allLabel: string;
  allLevelsAriaLabel: string;
  levelLabels: Record<DifficultyLevel, string>;
  learned?: Record<string, boolean>;
  onNavigate?: () => void;
}

const EMPTY_LEARNED: Record<string, boolean> = {};

export function CategorySidebarList({
  items,
  currentQuestionId,
  categoryTitle,
  categoryHref,
  navLabel,
  learnedLabel,
  allLabel,
  allLevelsAriaLabel,
  levelLabels,
  learned = EMPTY_LEARNED,
  onNavigate,
}: CategorySidebarListProps) {
  const { selectedLevel, setSelectedLevel, counts, filtered } = useLevelFilter(items, learned);
  const learnedCount = items.filter((item) => learned[item.id] === true).length;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link
          href={categoryHref}
          onClick={onNavigate}
          className="truncate font-mono text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-foreground transition-colors hover:text-brand"
        >
          {categoryTitle}
        </Link>
        <span dir="ltr" className="shrink-0 font-mono text-[0.68rem] text-muted-foreground">
          {learnedCount}/{items.length}
        </span>
      </div>

      <div
        role="group"
        aria-label={allLevelsAriaLabel}
        className="mb-3 grid grid-cols-4 gap-0.5 rounded-lg border border-border bg-card p-0.5"
      >
        {LEVEL_FILTER_OPTIONS.map((lvl) => {
          const isActive = selectedLevel === lvl;
          const count = counts[lvl];
          const label = lvl === 'all' ? allLabel : levelLabels[lvl];
          return (
            <Button
              key={lvl}
              type="button"
              variant="ghost"
              size="xs"
              disabled={lvl !== 'all' && count === 0}
              aria-pressed={isActive}
              aria-label={`${label} (${count})`}
              title={`${label} (${count})`}
              onClick={() => setSelectedLevel(lvl)}
              className={`h-6 w-full min-w-0 rounded-md px-1 text-[0.68rem] font-medium ${
                isActive
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              <span className="truncate">{label}</span>
            </Button>
          );
        })}
      </div>

      <nav aria-label={navLabel}>
        <ol className="space-y-0.5">
          {filtered.map((item) => {
            const isActive = item.id === currentQuestionId;
            const isLearned = learned[item.id] === true;
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-start gap-2 rounded-e-md border-s-2 py-1.5 pe-2 ps-2.5 text-xs leading-snug transition-colors ${
                    isActive
                      ? 'border-brand bg-secondary/80 font-medium text-foreground'
                      : 'border-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
                  }`}
                >
                  <span className="shrink-0 pt-0.5 font-mono text-[0.65rem] opacity-70">
                    {String(item.orderIndex).padStart(2, '0')}
                  </span>
                  <span
                    lang={item.contentLocale}
                    dir={item.contentDir}
                    className="min-w-0 flex-1 line-clamp-2"
                  >
                    {item.title}
                  </span>
                  {isLearned ? (
                    <>
                      <CheckCircle2
                        className="mt-0.5 size-3.5 shrink-0 text-brand"
                        aria-hidden="true"
                      />
                      <span className="sr-only"> ({learnedLabel})</span>
                    </>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
