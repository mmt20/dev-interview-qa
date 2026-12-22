import { AlertCircle, Info, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

interface CalloutProps {
  variant?: 'info' | 'tip' | 'warning';
  title?: string;
  children?: ReactNode;
}

const VARIANT_STYLES: Record<'info' | 'tip' | 'warning', string> = {
  info: 'border-border border-s-(--border-strong)',
  tip: 'border-(--brand)/30 border-s-(--brand)',
  warning: 'border-border border-s-foreground',
};

const VARIANT_ICONS = {
  info: Info,
  tip: Sparkles,
  warning: AlertCircle,
};

export function Callout({ variant = 'info', title, children }: CalloutProps) {
  const Icon = VARIANT_ICONS[variant];

  return (
    <aside
      className={`my-5 rounded-lg border border-s-2 bg-card p-4 text-sm text-(--ink-secondary) ${VARIANT_STYLES[variant]}`}
    >
      {title ? (
        <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-foreground">
          <Icon className="size-3.5 shrink-0 text-brand" aria-hidden="true" />
          <span>{title}</span>
        </p>
      ) : null}
      <div>{children}</div>
    </aside>
  );
}
