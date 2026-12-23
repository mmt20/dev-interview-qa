'use client';

import { PanelLeft } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import type { Locale } from '@/config/locales';

interface StudySidebarDrawerProps {
  locale: Locale;
  triggerTitle: string;
  triggerCountText: string;
  sheetTitle: string;
  openAriaLabel: string;
  children: (close: () => void) => ReactNode;
}

export function StudySidebarDrawer({
  locale,
  triggerTitle,
  triggerCountText,
  sheetTitle,
  openAriaLabel,
  children,
}: StudySidebarDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-5 lg:hidden">
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label={openAriaLabel}
        className="flex h-10 w-full items-center justify-between gap-2 bg-card px-3 text-xs"
      >
        <span className="flex min-w-0 items-center gap-2">
          <PanelLeft className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate font-medium text-foreground">{triggerTitle}</span>
        </span>
        <span dir="ltr" className="shrink-0 font-mono text-[0.7rem] text-muted-foreground">
          {triggerCountText}
        </span>
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side={locale === 'ar' ? 'right' : 'left'}
          className="flex w-75 max-w-[85vw] flex-col p-0"
        >
          <SheetHeader className="border-b border-border px-4 py-3">
            <SheetTitle className="font-mono text-xs uppercase tracking-[0.06em]">
              {sheetTitle}
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-4">{children(() => setOpen(false))}</div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
