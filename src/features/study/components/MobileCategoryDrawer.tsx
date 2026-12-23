'use client';

import type { Locale } from '@/config/locales';
import {
  CategorySidebarList,
  type CategorySidebarItem,
  type CategorySidebarLabels,
} from './CategorySidebarList';
import { StudySidebarDrawer } from './StudySidebarDrawer';

interface MobileCategoryDrawerProps {
  locale: Locale;
  items: CategorySidebarItem[];
  currentQuestionId: string;
  questionIndex: number;
  categoryTitle: string;
  categoryHref: string;
  triggerLabel: string;
  openAriaLabel: string;
  labels: CategorySidebarLabels;
  learned?: Record<string, boolean>;
}

export function MobileCategoryDrawer({
  locale,
  items,
  currentQuestionId,
  questionIndex,
  categoryTitle,
  categoryHref,
  triggerLabel,
  openAriaLabel,
  labels,
  learned,
}: MobileCategoryDrawerProps) {
  return (
    <StudySidebarDrawer
      locale={locale}
      triggerTitle={categoryTitle}
      triggerCountText={`${questionIndex}/${items.length}`}
      sheetTitle={triggerLabel}
      openAriaLabel={`${openAriaLabel}: ${categoryTitle}`}
    >
      {(close) => (
        <CategorySidebarList
          items={items}
          currentQuestionId={currentQuestionId}
          categoryTitle={categoryTitle}
          categoryHref={categoryHref}
          labels={labels}
          learned={learned}
          onNavigate={close}
        />
      )}
    </StudySidebarDrawer>
  );
}
