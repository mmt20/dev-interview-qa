'use client';

import { useCallback, useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

const AUTO_PLAY_INTERVAL_MS = 1700;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void): () => void {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

interface ContentVisibilityEvent extends Event {
  skipped?: boolean;
}

export interface DiagramPlaybackState {
  currentStep: number;
  isPaused: boolean;
  prefersReducedMotion: boolean;
  selectStep: (index: number) => void;
  togglePause: () => void;
}

export function useDiagramPlayback(
  totalSteps: number,
  containerRef?: RefObject<HTMLElement | null>,
): DiagramPlaybackState {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const [currentStep, setCurrentStep] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [isOffscreen, setIsOffscreen] = useState(false);

  const isPaused = userPaused || prefersReducedMotion;

  useEffect(() => {
    const node = containerRef?.current;
    if (!node || typeof document === 'undefined') return;

    const supportsContentVisibility = 'contentVisibility' in document.documentElement.style;
    if (supportsContentVisibility) {
      const handleStateChange = (event: Event) => {
        const cvEvent = event as ContentVisibilityEvent;
        if (typeof cvEvent.skipped === 'boolean') {
          setIsOffscreen(cvEvent.skipped);
        }
      };
      node.addEventListener('contentvisibilityautostatechange', handleStateChange);
      return () => {
        node.removeEventListener('contentvisibilityautostatechange', handleStateChange);
      };
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setIsOffscreen(!entry.isIntersecting);
        },
        { rootMargin: '200px' },
      );
      observer.observe(node);
      return () => observer.disconnect();
    }

    return undefined;
  }, [containerRef]);

  useEffect(() => {
    if (isPaused || isOffscreen || totalSteps <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % totalSteps);
    }, AUTO_PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, isOffscreen, totalSteps]);

  const selectStep = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalSteps) return;
      setUserPaused(true);
      setCurrentStep(index);
    },
    [totalSteps],
  );

  const togglePause = useCallback(() => {
    setUserPaused((prev) => {
      if (prefersReducedMotion) return true;
      return !prev;
    });
  }, [prefersReducedMotion]);

  return {
    currentStep,
    isPaused,
    prefersReducedMotion,
    selectStep,
    togglePause,
  };
}
