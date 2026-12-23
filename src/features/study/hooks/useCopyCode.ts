'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type CopyStatus = 'idle' | 'copied' | 'failed';

let lastLiveMessage = '';

interface UseCopyCodeOptions {
  copiedText: string;
  failedText: string;
}

export function useCopyCode({ copiedText, failedText }: UseCopyCodeOptions) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const [liveMessage, setLiveMessage] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const reportResult = useCallback(
    (ok: boolean) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      setStatus(ok ? 'copied' : 'failed');
      let nextMessage = ok ? copiedText : failedText;
      // VoiceOver skips identical consecutive live-region announcements.
      if (nextMessage === lastLiveMessage) {
        nextMessage += '\u00A0';
      }
      lastLiveMessage = nextMessage;
      setLiveMessage(nextMessage);

      timerRef.current = window.setTimeout(() => {
        setStatus('idle');
        setLiveMessage('');
        timerRef.current = null;
      }, 2000);
    },
    [copiedText, failedText],
  );

  const markFailed = useCallback(() => {
    reportResult(false);
  }, [reportResult]);

  const copyText = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      let ok = false;
      try {
        await navigator.clipboard.writeText(trimmed);
        ok = true;
      } catch {
        ok = false;
      }

      reportResult(ok);
    },
    [reportResult],
  );

  return { status, liveMessage, copyText, markFailed };
}
