'use client';

import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export interface TrackTopicSidebarItem {
  slug: string;
  orderIndex: number;
  href: string;
  title: string;
  questionCount: number;
  questionIds: string[];
  diagramCount: number;
}

export interface TrackTopicsSidebarLabels {
  nav: string;
  completed: string;
}

interface TrackTopicsSidebarProps {
  items: TrackTopicSidebarItem[];
  currentCategorySlug: string;
  trackTitle: string;
  trackHref: string;
  labels: TrackTopicsSidebarLabels;
  learned?: Record<string, boolean>;
  onNavigate?: () => void;
}

const EMPTY_LEARNED: Record<string, boolean> = {};

export function TrackTopicsSidebar({
  items,
  currentCategorySlug,
  trackTitle,
  trackHref,
  labels,
  learned = EMPTY_LEARNED,
  onNavigate,
}: TrackTopicsSidebarProps) {
  let learnedTotal = 0;
  let questionTotal = 0;
  for (const item of items) {
    questionTotal += item.questionCount;
    for (const id of item.questionIds) {
      if (learned[id] === true) learnedTotal += 1;
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link
          href={trackHref}
          onClick={onNavigate}
          className="truncate font-mono text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-foreground transition-colors hover:text-brand"
        >
          {trackTitle}
        </Link>
        <span dir="ltr" className="shrink-0 font-mono text-[0.68rem] text-muted-foreground">
          {learnedTotal}/{questionTotal}
        </span>
      </div>

      <nav aria-label={labels.nav}>
        <ol className="space-y-0.5">
          {items.map((item) => {
            const isActive = item.slug === currentCategorySlug;
            const done = item.questionIds.filter((id) => learned[id] === true).length;
            const isComplete = item.questionCount > 0 && done === item.questionCount;

            return (
              <li key={item.slug}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-start gap-2 rounded-e-md border-s-2 py-2 pe-2 ps-2.5 text-xs leading-snug transition-colors ${
                    isActive
                      ? 'border-brand bg-secondary/80 font-medium text-foreground'
                      : 'border-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
                  }`}
                >
                  <span className="shrink-0 pt-0.5 font-mono text-[0.65rem] opacity-70">
                    {String(item.orderIndex).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1 line-clamp-2">{item.title}</span>
                  <span className="flex shrink-0 items-center gap-1 pt-0.5">
                    {isComplete ? (
                      <>
                        <CheckCircle2 className="size-3.5 text-brand" aria-hidden="true" />
                        <span className="sr-only"> ({labels.completed})</span>
                      </>
                    ) : null}
                    <span dir="ltr" className="font-mono text-[0.65rem] text-muted-foreground">
                      {done}/{item.questionCount}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
