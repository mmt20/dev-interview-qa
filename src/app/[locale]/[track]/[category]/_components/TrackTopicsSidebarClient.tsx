'use client';

import type { Locale } from '@/config/locales';
import { useProgress } from '@/features/progress';
import {
  MobileTrackTopicsDrawer,
  TrackTopicsSidebar,
  type TrackTopicSidebarItem,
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
  completedLabel: string;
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
  completedLabel,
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
        navLabel={sectionLabel}
        completedLabel={completedLabel}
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
      navLabel={sectionLabel}
      completedLabel={completedLabel}
      learned={learned}
    />
  );
}
