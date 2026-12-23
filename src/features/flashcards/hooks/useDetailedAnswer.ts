'use client';

import { useCallback, useEffect, useState } from 'react';
import { parseMarkdownAnswer, type AnswerBlock } from '../engine/parse-markdown-answer';

const detailCache = new Map<string, AnswerBlock[]>();

interface DetailedAnswerState {
  url: string | null;
  retryNonce: number;
  blocks: AnswerBlock[] | null;
  loading: boolean;
  error: boolean;
}

export function useDetailedAnswer(
  url: string | null,
  summary: string,
): { blocks: AnswerBlock[] | null; loading: boolean; error: boolean; retry: () => void } {
  const [retryNonce, setRetryNonce] = useState(0);
  const [state, setState] = useState<DetailedAnswerState>({
    url: null,
    retryNonce: 0,
    blocks: null,
    loading: false,
    error: false,
  });

  const retry = useCallback(() => {
    setRetryNonce((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!url || detailCache.has(url) || typeof fetch !== 'function') {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    fetch(url, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Failed to load detailed answer (${res.status})`);
        }
        return res.text();
      })
      .then((text) => {
        if (cancelled) return;
        const parsed = text ? parseMarkdownAnswer(text, summary) : [];
        detailCache.set(url, parsed);
        setState({ url, retryNonce, blocks: parsed, loading: false, error: false });
      })
      .catch(() => {
        if (cancelled || controller.signal.aborted) return;
        // Do not cache transient failures so flipping again or clicking Retry can recover.
        setState({ url, retryNonce, blocks: null, loading: false, error: true });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [url, summary, retryNonce]);

  if (!url) {
    return { blocks: null, loading: false, error: false, retry };
  }

  const cached = detailCache.get(url);
  if (cached !== undefined) {
    return { blocks: cached, loading: false, error: false, retry };
  }

  if (state.url === url && state.retryNonce === retryNonce) {
    return { blocks: state.blocks, loading: state.loading, error: state.error, retry };
  }

  return { blocks: null, loading: true, error: false, retry };
}
