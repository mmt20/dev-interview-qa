'use client';

import { PanelLeft } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import type { Locale } from '@/config/locales';
import { TrackTopicsSidebar, type TrackTopicSidebarItem } from './TrackTopicsSidebar';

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
  navLabel: string;
  completedLabel: string;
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
  navLabel,
  completedLabel,
  learned,
}: MobileTrackTopicsDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-5 lg:hidden">
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label={`${openAriaLabel}: ${trackTitle}`}
        className="flex h-10 w-full items-center justify-between gap-2 bg-card px-3 text-xs"
      >
        <span className="flex min-w-0 items-center gap-2">
          <PanelLeft className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate font-medium text-foreground">{currentCategoryTitle}</span>
        </span>
        <span dir="ltr" className="shrink-0 font-mono text-[0.7rem] text-muted-foreground">
          {currentIndex}/{items.length}
        </span>
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side={locale === 'ar' ? 'right' : 'left'}
          className="flex w-75 max-w-[85vw] flex-col p-0"
        >
          <SheetHeader className="border-b border-border px-4 py-3">
            <SheetTitle className="font-mono text-xs uppercase tracking-[0.06em]">
              {triggerLabel}
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <TrackTopicsSidebar
              items={items}
              currentCategorySlug={currentCategorySlug}
              trackTitle={trackTitle}
              trackHref={trackHref}
              navLabel={navLabel}
              completedLabel={completedLabel}
              learned={learned}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
