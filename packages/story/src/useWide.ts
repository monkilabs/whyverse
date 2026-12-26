'use client';

import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { onPageScroll, scrolled } from './pageScroll';

/** In pixels. A finger that rests on the screen moves the page by less. */
const LEAVES = 60;

export interface Wide {
  /** The stop whose wide view is open. */
  stop: string | undefined;
  /** Goes on the button that ends the view. */
  closer: RefObject<HTMLButtonElement | null>;
  /** `opener` is the button in the answer. */
  show(stop: string, opener: HTMLElement): void;
  close(): void;
}

/** The wide view of a stop's picture. It is over when the visitor ends it or goes on. */
export function useWide(): Wide {
  const [stop, setStop] = useState<string>();
  const opener = useRef<HTMLElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  /** The visitor ended it, so they are where they were before. */
  const returns = useRef(false);
  const open = stop !== undefined;

  const show = useCallback((which: string, button: HTMLElement) => {
    opener.current = button;
    setStop(which);
  }, []);
  const close = useCallback(() => {
    returns.current = true;
    setStop(undefined);
  }, []);

  useEffect(() => {
    if (!open) {
      if (returns.current) opener.current?.focus({ preventScroll: true });
      returns.current = false;
      return;
    }
    closer.current?.focus({ preventScroll: true });
    let start = scrolled();
    let width = innerWidth;
    // Who turns the phone wants to see the line across it. A page of another shape has its stops elsewhere, so it goes back to this one.
    const turn = () => {
      opener.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
      start = scrolled();
      width = innerWidth;
    };
    const stopListening = onPageScroll(() => {
      // Some browsers move the page first, and tell about its new size later.
      if (innerWidth === width && Math.abs(scrolled() - start) > LEAVES) setStop(undefined);
    });
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close();
    addEventListener('resize', turn);
    addEventListener('keydown', onKey);
    return () => {
      stopListening();
      removeEventListener('resize', turn);
      removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  return { stop, closer, show, close };
}
