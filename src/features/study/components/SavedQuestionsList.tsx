'use client';

import { ArrowRight, Bookmark, CheckCircle2, Circle, Clock, Layers, Search } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { Locale } from '@/config/locales';
import type { DifficultyLevel } from '@/types/content';
import { LEVEL_FILTER_OPTIONS } from '../hooks/useLevelFilter';

export interface SavedQuestionItem {
  id: string;
  track: string;
  trackTitle: string;
  category: string;
  categoryTitle: string;
  slug: string;
  level: DifficultyLevel;
  title: string;
  summary: string;
  tags: string[];
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
  hasDiagram: boolean;
  showUntranslatedBadge: boolean;
  readMinutes: number;
}

interface SavedTrackOption {
  slug: string;
  title: string;
  href: string;
}

interface SavedQuestionsListProps {
  items: SavedQuestionItem[];
  tracks: SavedTrackOption[];
  locale: Locale;
  learned?: Record<string, boolean>;
  bookmarks?: Record<string, boolean>;
  onToggleLearned?: (questionId: string) => void;
  onToggleBookmark?: (questionId: string) => void;
  allTracksLabel: string;
  allLevelsLabel: string;
  showingLabel: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  emptyTitle: string;
  emptyBody: string;
  emptyFilteredLabel: string;
  resetFiltersLabel: string;
  practiceSavedLabel: string;
  markLearnedActionLabel: string;
  unmarkLearnedActionLabel: string;
  learnedBadgeLabel: string;
  saveActionLabel: string;
  unsaveActionLabel: string;
  diagramBadge: string;
  untranslatedBadge: string;
  minReadLabel: string;
  levelLabels: Record<DifficultyLevel, string>;
}

const EMPTY_RECORD: Record<string, boolean> = {};

export function SavedQuestionsList({
  items,
  tracks,
  locale,
  learned = EMPTY_RECORD,
  bookmarks = EMPTY_RECORD,
  onToggleLearned,
  onToggleBookmark,
  allTracksLabel,
  allLevelsLabel,
  showingLabel,
  searchPlaceholder,
  searchAriaLabel,
  emptyTitle,
  emptyBody,
  emptyFilteredLabel,
  resetFiltersLabel,
  practiceSavedLabel,
  markLearnedActionLabel,
  unmarkLearnedActionLabel,
  learnedBadgeLabel,
  saveActionLabel,
  unsaveActionLabel,
  diagramBadge,
  untranslatedBadge,
  minReadLabel,
  levelLabels,
}: SavedQuestionsListProps) {
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<'all' | DifficultyLevel>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const savedItems = useMemo(
    () => items.filter((item) => bookmarks[item.id] === true),
    [bookmarks, items],
  );

  const trackCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of savedItems) {
      map.set(item.track, (map.get(item.track) ?? 0) + 1);
    }
    return map;
  }, [savedItems]);

  const levelCounts = useMemo(() => {
    const counts: Record<'all' | DifficultyLevel, number> = {
      all: savedItems.length,
      junior: 0,
      mid: 0,
      senior: 0,
    };
    for (const item of savedItems) {
      counts[item.level] += 1;
    }
    return counts;
  }, [savedItems]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    return savedItems.filter((item) => {
      if (selectedTrack !== 'all' && item.track !== selectedTrack) return false;
      if (selectedLevel !== 'all' && item.level !== selectedLevel) return false;
      if (trimmedQuery.length > 0) {
        const haystack = [
          item.title,
          item.summary,
          item.trackTitle,
          item.categoryTitle,
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(trimmedQuery)) return false;
      }
      return true;
    });
  }, [savedItems, selectedLevel, selectedTrack, trimmedQuery]);

  function resetFilters() {
    setSelectedTrack('all');
    setSelectedLevel('all');
    setSearchQuery('');
  }

  if (savedItems.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-4 p-8 text-center sm:p-12">
        <div className="flex size-11 items-center justify-center rounded-full border border-border bg-secondary">
          <Bookmark className="size-5 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="max-w-md space-y-1.5">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">{emptyTitle}</h2>
          <p className="text-sm text-muted-foreground">{emptyBody}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {tracks.map((track) => (
            <Link
              key={track.slug}
              href={track.href}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <span>{track.title}</span>
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </Card>
    );
  }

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

        <Link
          href={`/${locale}/flashcards?saved=1`}
          className={buttonVariants({ variant: 'default', size: 'sm' })}
        >
          <Layers className="size-3.5" aria-hidden="true" />
          <span>{practiceSavedLabel}</span>
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={allTracksLabel}>
          <Button
            type="button"
            variant={selectedTrack === 'all' ? 'pill' : 'outline'}
            size="sm"
            aria-pressed={selectedTrack === 'all'}
            onClick={() => setSelectedTrack('all')}
            className="rounded-full font-mono text-[0.7rem]"
          >
            <span>{allTracksLabel}</span>
            <span className={selectedTrack === 'all' ? 'opacity-80' : 'text-(--muted-subtle)'}>
              {savedItems.length}
            </span>
          </Button>
          {tracks.map((track) => {
            const count = trackCounts.get(track.slug) ?? 0;
            const active = selectedTrack === track.slug;
            return (
              <Button
                key={track.slug}
                type="button"
                variant={active ? 'pill' : 'outline'}
                size="sm"
                disabled={count === 0}
                aria-pressed={active}
                onClick={() => setSelectedTrack(track.slug)}
                className="rounded-full font-mono text-[0.7rem]"
              >
                <span>{track.title}</span>
                <span className={active ? 'opacity-80' : 'text-(--muted-subtle)'}>{count}</span>
              </Button>
            );
          })}
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label={allLevelsLabel}
        >
          {LEVEL_FILTER_OPTIONS.map((lvl) => {
            const active = selectedLevel === lvl;
            const count = levelCounts[lvl];
            const label = lvl === 'all' ? allLevelsLabel : levelLabels[lvl];
            return (
              <Button
                key={lvl}
                type="button"
                variant={active ? 'secondary' : 'ghost'}
                size="xs"
                disabled={lvl !== 'all' && count === 0}
                aria-pressed={active}
                onClick={() => setSelectedLevel(lvl)}
                className="font-mono text-[0.68rem]"
              >
                <span>{label}</span>
                <span className="opacity-70">{count}</span>
              </Button>
            );
          })}
          <span className="ms-1 font-mono text-[0.7rem] text-muted-foreground">
            {showingLabel}{' '}
            <span dir="ltr">
              {filtered.length}/{savedItems.length}
            </span>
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
            const toggleLabel = isLearned
              ? `${unmarkLearnedActionLabel}: ${q.title}`
              : `${markLearnedActionLabel}: ${q.title}`;
            const unsaveLabel = `${unsaveActionLabel}: ${q.title}`;
            const displayTags = q.tags.filter((tag) => tag.toLowerCase() !== q.level).slice(0, 3);

            return (
              <li
                key={q.id}
                className={`question-list-item flex items-start gap-3 p-4 transition-colors hover:bg-secondary/60 sm:p-5 ${
                  isLearned ? 'bg-secondary/20' : ''
                }`}
              >
                <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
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
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-pressed="true"
                    aria-label={unsaveLabel}
                    title={unsaveActionLabel ?? saveActionLabel}
                    onClick={() => onToggleBookmark?.(q.id)}
                    className="text-brand hover:text-foreground"
                  >
                    <Bookmark className="size-3.5 fill-current" aria-hidden="true" />
                  </Button>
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
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[0.68rem] text-muted-foreground">
                      {q.trackTitle} / {q.categoryTitle}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[0.68rem] text-muted-foreground">
                      <Clock className="size-3" aria-hidden="true" />
                      <span>
                        {q.readMinutes} {minReadLabel}
                      </span>
                    </span>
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
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
