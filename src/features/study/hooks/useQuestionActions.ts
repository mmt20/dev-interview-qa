'use client';

import { useCallback, useMemo } from 'react';
import { useCopyCode } from './useCopyCode';

export interface AiPromptUrlsInput {
  title: string;
  trackTitle: string;
  categoryTitle: string;
  canonicalUrl: string;
  markdownPath: string;
}

export function buildAiPromptUrls({
  title,
  trackTitle,
  categoryTitle,
  canonicalUrl,
  markdownPath,
}: AiPromptUrlsInput): { chatGptUrl: string; claudeUrl: string } {
  const prompt = `Read this technical interview question (${trackTitle} / ${categoryTitle}: "${title}") and help me practice it with deeper follow-ups and edge cases.\n\nPage: ${canonicalUrl}\nMarkdown: ${new URL(markdownPath, canonicalUrl).toString()}`;
  const encoded = encodeURIComponent(prompt);
  return {
    chatGptUrl: `https://chatgpt.com/?q=${encoded}`,
    claudeUrl: `https://claude.ai/new?q=${encoded}`,
  };
}

interface UseQuestionActionsOptions extends AiPromptUrlsInput {
  labels: {
    markdownCopied: string;
    markdownFailed: string;
  };
}

export function useQuestionActions({
  title,
  trackTitle,
  categoryTitle,
  canonicalUrl,
  markdownPath,
  labels,
}: UseQuestionActionsOptions) {
  const { status, liveMessage, copyText, markFailed } = useCopyCode({
    copiedText: labels.markdownCopied,
    failedText: labels.markdownFailed,
  });

  const handleCopyMarkdown = useCallback(async () => {
    try {
      const response = await fetch(markdownPath);
      if (!response.ok) {
        markFailed();
        return;
      }
      const text = await response.text();
      if (!text.trim()) {
        markFailed();
        return;
      }
      await copyText(text);
    } catch {
      markFailed();
    }
  }, [copyText, markFailed, markdownPath]);

  const { chatGptUrl, claudeUrl } = useMemo(
    () =>
      buildAiPromptUrls({
        title,
        trackTitle,
        categoryTitle,
        canonicalUrl,
        markdownPath,
      }),
    [canonicalUrl, categoryTitle, markdownPath, title, trackTitle],
  );

  return {
    status,
    liveMessage,
    handleCopyMarkdown,
    chatGptUrl,
    claudeUrl,
  };
}
