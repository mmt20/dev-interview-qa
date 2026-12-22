'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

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

export interface DiagramPlaybackState {
  currentStep: number;
  isPaused: boolean;
  prefersReducedMotion: boolean;
  selectStep: (index: number) => void;
  togglePause: () => void;
}

export function useDiagramPlayback(totalSteps: number): DiagramPlaybackState {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const [currentStep, setCurrentStep] = useState(0);
  const [userPaused, setUserPaused] = useState(false);

  const isPaused = userPaused || prefersReducedMotion;

  useEffect(() => {
    if (isPaused || totalSteps <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % totalSteps);
    }, AUTO_PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, totalSteps]);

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
