import type { ReactNode } from 'react';

interface CalloutProps {
  variant?: 'info' | 'tip' | 'warning';
  title?: string;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<'info' | 'tip' | 'warning', string> = {
  info: 'border-(--border-strong)',
  tip: 'border-(--accent)/45',
  warning: 'border-(--border-strong)',
};

export function Callout({ variant = 'info', title, children }: CalloutProps) {
  return (
    <aside
      className={`my-5 rounded-lg border bg-(--surface) p-4 text-sm text-(--ink-secondary) ${VARIANT_CLASSES[variant]}`}
    >
      {title ? <p className="mb-1 font-semibold text-(--ink)">{title}</p> : null}
      <div>{children}</div>
    </aside>
  );
}
