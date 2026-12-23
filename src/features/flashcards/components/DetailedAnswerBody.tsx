'use client';

import { RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import type { AnswerBlock } from '../engine/parse-markdown-answer';

interface DetailedAnswerBodyProps {
  blocks: AnswerBlock[] | null;
  loading: boolean;
  error?: boolean;
  headingLabel: string;
  loadingLabel: string;
  errorLabel?: string;
  retryLabel?: string;
  onRetry?: () => void;
}

function renderInlineTokens(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={index}
          dir="ltr"
          className="rounded border border-border bg-secondary px-1 py-0.5 font-mono text-[0.82em] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export function DetailedAnswerBody({
  blocks,
  loading,
  error = false,
  headingLabel,
  loadingLabel,
  errorLabel = 'Could not load the detailed explanation.',
  retryLabel = 'Retry',
  onRetry,
}: DetailedAnswerBodyProps) {
  if (loading) {
    return (
      <div className="space-y-2.5 border-t border-border pt-4" aria-busy="true">
        <p className="font-mono text-[0.64rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {loadingLabel}
        </p>
        <div className="space-y-2" aria-hidden="true">
          <div className="h-3 w-4/5 animate-pulse rounded bg-secondary" />
          <div className="h-3 w-full animate-pulse rounded bg-secondary" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-secondary" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5"
      >
        <p className="text-xs text-muted-foreground">{errorLabel}</p>
        {onRetry ? (
          <Button type="button" variant="outline" size="xs" onClick={onRetry}>
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>{retryLabel}</span>
          </Button>
        ) : null}
      </div>
    );
  }

  if (!blocks || blocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3 border-t border-border pt-4">
      <p className="font-mono text-[0.64rem] font-semibold uppercase tracking-wider text-muted-foreground">
        {headingLabel}
      </p>

      {blocks.map((block, idx) => {
        if (block.kind === 'heading') {
          return block.level === 2 ? (
            <h3 key={idx} className="pt-1 text-sm font-semibold tracking-tight text-foreground">
              {renderInlineTokens(block.text)}
            </h3>
          ) : (
            <h4 key={idx} className="text-[0.82rem] font-semibold text-foreground">
              {renderInlineTokens(block.text)}
            </h4>
          );
        }

        if (block.kind === 'paragraph') {
          return (
            <p key={idx} className="text-sm leading-relaxed text-(--ink-secondary)">
              {renderInlineTokens(block.text)}
            </p>
          );
        }

        if (block.kind === 'code') {
          return (
            <div
              key={idx}
              dir="ltr"
              className="overflow-hidden rounded-lg border border-border bg-background"
            >
              {block.lang ? (
                <div className="border-b border-border bg-secondary/40 px-3 py-1 font-mono text-[0.64rem] uppercase tracking-wider text-muted-foreground">
                  {block.lang}
                </div>
              ) : null}
              <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground">
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        if (block.kind === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={idx}
              className={`space-y-1 ps-5 text-sm leading-relaxed text-(--ink-secondary) ${
                block.ordered ? 'list-decimal' : 'list-disc'
              }`}
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineTokens(item)}</li>
              ))}
            </ListTag>
          );
        }

        if (block.kind === 'table') {
          return (
            <div key={idx} className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full border-collapse text-start text-xs">
                <thead className="bg-secondary/50">
                  <tr>
                    {block.headers.map((header, hIdx) => (
                      <th
                        key={hIdx}
                        className="border-b border-border px-3 py-2 text-start font-semibold text-foreground"
                      >
                        {renderInlineTokens(header)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-background">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 text-(--ink-secondary)">
                          {renderInlineTokens(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <blockquote
            key={idx}
            className="border-s-2 border-brand/60 ps-3 text-sm leading-relaxed text-muted-foreground"
          >
            {renderInlineTokens(block.text)}
          </blockquote>
        );
      })}
    </div>
  );
}
