import { Badge } from '@/components/ui/badge';

interface BrandMarkProps {
  showBadge?: boolean;
  compactNameOnMobile?: boolean;
  size?: 'sm' | 'md';
}

export function BrandMark({
  showBadge = false,
  compactNameOnMobile = false,
  size = 'md',
}: BrandMarkProps) {
  const boxSize = size === 'sm' ? 'size-6' : 'size-7';
  const iconSize = size === 'sm' ? 'size-3.5' : 'size-4';
  const textSize = size === 'sm' ? 'text-sm' : 'text-[0.95rem]';

  return (
    <span className="inline-flex items-center gap-2.5" dir="ltr">
      <span
        className={`inline-flex ${boxSize} shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={iconSize}
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M8.5 7 4 12l4.5 5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="m14.5 6.5-4 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18.25" cy="15.75" r="2.25" fill="var(--brand)" />
        </svg>
      </span>

      <span
        className={`${textSize} leading-none tracking-[-0.03em] ${
          compactNameOnMobile ? 'hidden sm:inline' : 'inline'
        }`}
      >
        <span className="font-semibold text-foreground">Dev</span>
        <span className="font-medium text-muted-foreground">Interview</span>
      </span>

      {showBadge ? (
        <Badge
          variant="outline"
          className="hidden px-1.5 py-0 font-mono text-[0.6rem] xl:inline-flex"
        >
          Q&amp;A
        </Badge>
      ) : null}
    </span>
  );
}
