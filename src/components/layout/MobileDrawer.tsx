'use client';

import { Database, Layout, Menu, Terminal } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { BrandMark } from '@/components/shared/BrandMark';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { Locale } from '@/config/locales';

export interface MobileNavLabels {
  openMenu: string;
  closeMenu: string;
  menuLabel: string;
  tracksHeading: string;
  studyHeading: string;
  frontend: string;
  backend: string;
  devops: string;
}

interface MobileDrawerProps {
  locale: Locale;
  brand: string;
  labels: MobileNavLabels;
  progressSlot?: ReactNode;
  bookmarkSlot?: ReactNode;
}

export function MobileDrawer({
  locale,
  brand,
  labels,
  progressSlot,
  bookmarkSlot,
}: MobileDrawerProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? '';

  const trackItems = [
    { href: `/${locale}/frontend`, label: labels.frontend, Icon: Layout },
    { href: `/${locale}/backend`, label: labels.backend, Icon: Database },
    { href: `/${locale}/devops`, label: labels.devops, Icon: Terminal },
  ];

  return (
    <div className="flex items-center md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button variant="outline" size="icon" aria-label={labels.openMenu}>
              <Menu className="size-4" aria-hidden="true" />
            </Button>
          }
        />
        <SheetContent side={locale === 'ar' ? 'left' : 'right'} aria-label={labels.menuLabel}>
          <SheetHeader>
            <SheetTitle aria-label={brand}>
              <BrandMark size="sm" />
            </SheetTitle>
          </SheetHeader>

          <Separator className="my-2" />

          <div className="px-3 py-2">
            <p className="mb-1.5 px-3 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
              {labels.tracksHeading}
            </p>
            <nav aria-label={labels.tracksHeading} className="flex flex-col gap-1">
              {trackItems.map(({ href, label, Icon }) => {
                const isActive = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-secondary text-foreground'
                        : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
                    }`}
                  >
                    <Icon
                      className={`size-4 shrink-0 ${
                        isActive ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {progressSlot || bookmarkSlot ? (
            <>
              <Separator className="my-2" />
              <div className="space-y-2 px-4 py-2" onClick={() => setOpen(false)}>
                <p className="mb-2 px-2 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  {labels.studyHeading}
                </p>
                {progressSlot}
                {bookmarkSlot}
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
