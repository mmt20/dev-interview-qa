'use client';

import { Bot, Check, ChevronDown, Copy, FileText, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCopyCode } from '../hooks/useCopyCode';

export interface QuestionActionsLabels {
  copyMarkdown: string;
  markdownCopied: string;
  markdownFailed: string;
  moreActions: string;
  viewMarkdown: string;
  openInChatGpt: string;
  openInClaude: string;
}

interface QuestionActionsMenuProps {
  title: string;
  trackTitle: string;
  categoryTitle: string;
  canonicalUrl: string;
  markdownPath: string;
  labels: QuestionActionsLabels;
}

export function QuestionActionsMenu({
  title,
  trackTitle,
  categoryTitle,
  canonicalUrl,
  markdownPath,
  labels,
}: QuestionActionsMenuProps) {
  const { status, liveMessage, copyText } = useCopyCode({
    copiedText: labels.markdownCopied,
    failedText: labels.markdownFailed,
  });

  async function handleCopyMarkdown() {
    try {
      const response = await fetch(markdownPath);
      if (!response.ok) {
        await copyText('');
        return;
      }
      const text = await response.text();
      await copyText(text);
    } catch {
      await copyText('');
    }
  }

  const prompt = `Read this technical interview question (${trackTitle} / ${categoryTitle}: "${title}") and help me practice it with deeper follow-ups and edge cases.\n\nPage: ${canonicalUrl}\nMarkdown: ${new URL(markdownPath, canonicalUrl).toString()}`;
  const chatGptUrl = `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
  const claudeUrl = `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;

  return (
    <div className="inline-flex items-center">
      <Button
        variant="outline"
        size="sm"
        onClick={() => void handleCopyMarkdown()}
        className="rounded-e-none"
      >
        {status === 'copied' ? (
          <Check className="size-3.5 text-brand" aria-hidden="true" />
        ) : status === 'failed' ? (
          <X className="size-3.5 text-destructive" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
        <span>{labels.copyMarkdown}</span>
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.moreActions}
              className="-ms-px rounded-s-none"
            >
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem
            render={
              <a
                href={markdownPath}
                target="_blank"
                rel="noreferrer"
                className="flex w-full cursor-pointer items-center gap-2"
              />
            }
          >
            <FileText className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>{labels.viewMarkdown}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            render={
              <a
                href={chatGptUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full cursor-pointer items-center gap-2"
              />
            }
          >
            <Sparkles className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>{labels.openInChatGpt}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            render={
              <a
                href={claudeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full cursor-pointer items-center gap-2"
              />
            }
          >
            <Bot className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>{labels.openInClaude}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <span role="status" className="sr-only">
        {liveMessage}
      </span>
    </div>
  );
}
