'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';

export interface TrackQuestionTarget {
  id: string;
  href: string;
  title: string;
}

interface TrackContinueCtaProps {
  questions: TrackQuestionTarget[];
  learned?: Record<string, boolean>;
  startLabel: string;
  continueLabel: string;
  reviewLabel: string;
}

const EMPTY_LEARNED: Record<string, boolean> = {};

export function TrackContinueCta({
  questions,
  learned = EMPTY_LEARNED,
  startLabel,
  continueLabel,
  reviewLabel,
}: TrackContinueCtaProps) {
  if (questions.length === 0) {
    return null;
  }

  const learnedCount = questions.filter((q) => learned[q.id] === true).length;
  const firstUnlearned = questions.find((q) => learned[q.id] !== true);
  const target = firstUnlearned ?? questions[0];
  if (!target) {
    return null;
  }

  const label =
    learnedCount === 0 ? startLabel : learnedCount < questions.length ? continueLabel : reviewLabel;

  return (
    <Link
      href={target.href}
      title={target.title}
      className={buttonVariants({ variant: 'pill', size: 'lg' })}
    >
      <span>{label}</span>
      <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
    </Link>
  );
}
