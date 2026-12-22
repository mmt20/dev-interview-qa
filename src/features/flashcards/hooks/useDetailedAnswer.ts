'use client';

import { useEffect, useState } from 'react';
import { parseMarkdownAnswer, type AnswerBlock } from '../engine/parse-markdown-answer';

const detailCache = new Map<string, AnswerBlock[]>();

interface DetailedAnswerState {
  url: string | null;
  blocks: AnswerBlock[] | null;
  loading: boolean;
}

export function useDetailedAnswer(
  url: string | null,
  summary: string,
): { blocks: AnswerBlock[] | null; loading: boolean } {
  const [state, setState] = useState<DetailedAnswerState>({
    url: null,
    blocks: null,
    loading: false,
  });

  useEffect(() => {
    if (!url || detailCache.has(url) || typeof fetch !== 'function') {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.text() : ''))
      .then((text) => {
        if (cancelled) return;
        const parsed = text ? parseMarkdownAnswer(text, summary) : [];
        detailCache.set(url, parsed);
        setState({ url, blocks: parsed, loading: false });
      })
      .catch(() => {
        if (cancelled || controller.signal.aborted) return;
        detailCache.set(url, []);
        setState({ url, blocks: [], loading: false });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [url, summary]);

  if (!url) {
    return { blocks: null, loading: false };
  }

  const cached = detailCache.get(url);
  if (cached !== undefined) {
    return { blocks: cached, loading: false };
  }

  if (state.url === url) {
    return { blocks: state.blocks, loading: state.loading };
  }

  return { blocks: null, loading: true };
}
