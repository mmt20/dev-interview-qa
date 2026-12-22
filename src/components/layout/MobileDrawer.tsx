'use client';

import { Database, Layers, Layout, Menu, Terminal } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { Locale } from '@/config/locales';

export interface MobileNavLabels {
  openMenu: string;
  closeMenu: string;
  menuLabel: string;
  frontend: string;
  backend: string;
  devops: string;
  flashcards: string;
}

interface MobileDrawerProps {
  locale: Locale;
  brand: string;
  labels: MobileNavLabels;
}

export function MobileDrawer({ locale, brand, labels }: MobileDrawerProps) {
  const [open, setOpen] = useState(false);

  const navItems = [
    { href: `/${locale}/frontend`, label: labels.frontend, Icon: Layout },
    { href: `/${locale}/backend`, label: labels.backend, Icon: Database },
    { href: `/${locale}/devops`, label: labels.devops, Icon: Terminal },
    { href: `/${locale}/flashcards`, label: labels.flashcards, Icon: Layers },
  ];

  return (
    <div className="md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button variant="outline" size="icon" aria-label={labels.openMenu}>
              <Menu className="size-4" aria-hidden="true" />
            </Button>
          }
        />
        <SheetContent side="right" aria-label={labels.menuLabel}>
          <SheetHeader>
            <SheetTitle className="text-sm font-semibold tracking-[-0.02em] text-foreground">
              {brand}
            </SheetTitle>
          </SheetHeader>

          <Separator className="my-2" />

          <nav aria-label={labels.menuLabel} className="flex flex-col gap-1 px-3 py-2">
            {navItems.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
