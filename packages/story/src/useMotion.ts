'use client';

import { useState, useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(listener: () => void) {
  const query = typeof window.matchMedia === 'function' ? window.matchMedia(QUERY) : undefined;
  query?.addEventListener?.('change', listener);
  return () => query?.removeEventListener?.('change', listener);
}

const wantsLess = () => typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches;

/** Follows the visitor's system until they press the button; then it follows the button. */
export function useMotion(): { moving: boolean; toggle: () => void } {
  // The server can't know. It answers "still", which is right for everybody until scripts run.
  const less = useSyncExternalStore(subscribe, wantsLess, () => true);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const moving = chosen ?? !less;
  return { moving, toggle: () => setChosen(!moving) };
}
