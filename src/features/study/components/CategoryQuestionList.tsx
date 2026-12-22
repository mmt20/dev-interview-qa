'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LevelBadge } from '@/components/shared/LevelBadge';
import type { Locale } from '@/config/locales';
import type { DifficultyLevel } from '@/types/content';

export interface CategoryQuestionRow {
  id: string;
  track: string;
  category: string;
  slug: string;
  level: DifficultyLevel;
  title: string;
  summary: string;
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
  hasDiagram: boolean;
  showUntranslatedBadge: boolean;
}

interface CategoryQuestionListProps {
  items: CategoryQuestionRow[];
  locale: Locale;
  allLevelsLabel: string;
  levelLabels: Record<DifficultyLevel, string>;
  diagramBadge: string;
  untranslatedBadge: string;
}

const LEVELS: Array<'all' | DifficultyLevel> = ['all', 'junior', 'mid', 'senior'];

export function CategoryQuestionList({
  items,
  locale,
  allLevelsLabel,
  levelLabels,
  diagramBadge,
  untranslatedBadge,
}: CategoryQuestionListProps) {
  const [selectedLevel, setSelectedLevel] = useState<'all' | DifficultyLevel>('all');

  const filtered =
    selectedLevel === 'all' ? items : items.filter((item) => item.level === selectedLevel);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={allLevelsLabel}>
        {LEVELS.map((lvl) => {
          const isActive = selectedLevel === lvl;
          const label = lvl === 'all' ? allLevelsLabel : levelLabels[lvl];
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedLevel(lvl)}
              aria-pressed={isActive}
              className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[0.7rem] transition-colors ${
                isActive
                  ? 'border-(--btn-active-bg) bg-(--btn-active-bg) text-(--btn-active-ink)'
                  : 'border-(--border) text-(--muted) hover:border-(--border-strong) hover:text-(--ink)'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <ol className="space-y-3">
        {filtered.map((q) => (
          <li key={q.id}>
            <Link
              href={`/${locale}/${q.track}/${q.category}/${q.slug}`}
              className="block rounded-lg border border-(--border) bg-(--surface) p-5 transition-colors hover:border-(--border-strong)"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold tracking-[-0.02em] text-(--ink)">
                  {q.title}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  {q.hasDiagram ? (
                    <span className="rounded-full border border-(--accent)/40 px-2 py-0.5 font-mono text-[0.65rem] text-(--accent)">
                      {diagramBadge}
                    </span>
                  ) : null}
                  {q.showUntranslatedBadge ? (
                    <span className="rounded-full border border-(--border) px-2 py-0.5 font-mono text-[0.65rem] text-(--muted)">
                      {untranslatedBadge}
                    </span>
                  ) : null}
                  <LevelBadge level={q.level} label={levelLabels[q.level]} />
                </div>
              </div>
              <p
                lang={q.contentLocale}
                dir={q.contentDir}
                className="mt-2 line-clamp-2 text-sm text-(--muted)"
              >
                {q.summary}
              </p>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
