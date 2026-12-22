'use client';

import { useCallback, useState, type ComponentType } from 'react';

export interface LazyComponentState<P> {
  Component: ComponentType<P> | null;
  isOpen: boolean;
  open: () => Promise<void>;
  close: () => void;
  toggle: () => void;
}

export function useLazyComponent<P>(
  loader: () => Promise<{ default: ComponentType<P> }>,
): LazyComponentState<P> {
  const [isOpen, setIsOpen] = useState(false);
  const [Component, setComponent] = useState<ComponentType<P> | null>(null);

  const open = useCallback(async () => {
    if (!Component) {
      const mod = await loader();
      setComponent(() => mod.default);
    }
    setIsOpen(true);
  }, [Component, loader]);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggle = useCallback(() => {
    if (isOpen) {
      setIsOpen(false);
    } else {
      void open();
    }
  }, [isOpen, open]);

  return { Component, isOpen, open, close, toggle };
}
