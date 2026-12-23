'use client';

import type { Locale } from '@/config/locales';
import { useProgress } from '@/features/progress';
import {
  MobileTrackTopicsDrawer,
  TrackTopicsSidebar,
  type TrackTopicSidebarItem,
  type TrackTopicsSidebarLabels,
} from '@/features/study';

interface TrackTopicsSidebarClientProps {
  variant: 'desktop' | 'mobile';
  locale: Locale;
  items: TrackTopicSidebarItem[];
  currentCategorySlug: string;
  currentCategoryTitle: string;
  currentIndex: number;
  trackTitle: string;
  trackHref: string;
  sectionLabel: string;
  openAriaLabel: string;
  labels: TrackTopicsSidebarLabels;
}

export function TrackTopicsSidebarClient({
  variant,
  locale,
  items,
  currentCategorySlug,
  currentCategoryTitle,
  currentIndex,
  trackTitle,
  trackHref,
  sectionLabel,
  openAriaLabel,
  labels,
}: TrackTopicsSidebarClientProps) {
  const { learned } = useProgress();

  if (variant === 'mobile') {
    return (
      <MobileTrackTopicsDrawer
        locale={locale}
        items={items}
        currentCategorySlug={currentCategorySlug}
        currentCategoryTitle={currentCategoryTitle}
        currentIndex={currentIndex}
        trackTitle={trackTitle}
        trackHref={trackHref}
        triggerLabel={sectionLabel}
        openAriaLabel={openAriaLabel}
        labels={labels}
        learned={learned}
      />
    );
  }

  return (
    <TrackTopicsSidebar
      items={items}
      currentCategorySlug={currentCategorySlug}
      trackTitle={trackTitle}
      trackHref={trackHref}
      labels={labels}
      learned={learned}
    />
  );
}
