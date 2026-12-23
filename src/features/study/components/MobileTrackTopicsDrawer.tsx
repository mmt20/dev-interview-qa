'use client';

import type { Locale } from '@/config/locales';
import { StudySidebarDrawer } from './StudySidebarDrawer';
import {
  TrackTopicsSidebar,
  type TrackTopicSidebarItem,
  type TrackTopicsSidebarLabels,
} from './TrackTopicsSidebar';

interface MobileTrackTopicsDrawerProps {
  locale: Locale;
  items: TrackTopicSidebarItem[];
  currentCategorySlug: string;
  currentCategoryTitle: string;
  currentIndex: number;
  trackTitle: string;
  trackHref: string;
  triggerLabel: string;
  openAriaLabel: string;
  labels: TrackTopicsSidebarLabels;
  learned?: Record<string, boolean>;
}

export function MobileTrackTopicsDrawer({
  locale,
  items,
  currentCategorySlug,
  currentCategoryTitle,
  currentIndex,
  trackTitle,
  trackHref,
  triggerLabel,
  openAriaLabel,
  labels,
  learned,
}: MobileTrackTopicsDrawerProps) {
  return (
    <StudySidebarDrawer
      locale={locale}
      triggerTitle={currentCategoryTitle}
      triggerCountText={`${currentIndex}/${items.length}`}
      sheetTitle={triggerLabel}
      openAriaLabel={`${openAriaLabel}: ${trackTitle}`}
    >
      {(close) => (
        <TrackTopicsSidebar
          items={items}
          currentCategorySlug={currentCategorySlug}
          trackTitle={trackTitle}
          trackHref={trackHref}
          labels={labels}
          learned={learned}
          onNavigate={close}
        />
      )}
    </StudySidebarDrawer>
  );
}
