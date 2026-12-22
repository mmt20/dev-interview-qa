'use client';

import { Check, Copy, X } from 'lucide-react';
import { useRef, type ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { useCopyCode } from '../hooks/useCopyCode';

export interface CodeBlockLabels {
  copyCode: string;
  copied: string;
  copyFailed: string;
}

interface CodeBlockProps extends ComponentProps<'pre'> {
  'data-language'?: string;
  labels?: CodeBlockLabels;
}

const DEFAULT_LABELS: CodeBlockLabels = {
  copyCode: 'Copy code',
  copied: 'Copied',
  copyFailed: 'Copy failed',
};

export function CodeBlock({
  children,
  className,
  labels = DEFAULT_LABELS,
  'data-language': dataLanguage,
  ...props
}: CodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const { status, liveMessage, copyText } = useCopyCode({
    copiedText: labels.copied,
    failedText: labels.copyFailed,
  });

  const language = dataLanguage && dataLanguage.trim().length > 0 ? dataLanguage : 'code';

  return (
    <div
      className="code-block-shell my-5 overflow-hidden rounded-lg border border-border bg-card"
      dir="ltr"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary/40 px-3 py-1.5">
        <span className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.04em] text-muted-foreground">
          {language}
        </span>
        <div className="relative flex items-center gap-1.5">
          {/* Live region sits outside the button so screen readers announce it reliably */}
          <span
            role="status"
            className={`font-mono text-[0.65rem] text-muted-foreground transition-opacity ${
              liveMessage ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {liveMessage}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => void copyText(preRef.current?.innerText ?? '')}
            aria-label={`${labels.copyCode} (${language})`}
            data-copied={status === 'copied' ? '' : undefined}
            data-failed={status === 'failed' ? '' : undefined}
            className="bg-background/80 text-muted-foreground hover:text-foreground"
          >
            {status === 'copied' ? (
              <Check className="size-3.5 text-brand" aria-hidden="true" />
            ) : status === 'failed' ? (
              <X className="size-3.5 text-destructive" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>
      <pre ref={preRef} data-language={dataLanguage} className={className} {...props}>
        {children}
      </pre>
    </div>
  );
}
