'use client';

import { useSyncExternalStore } from 'react';
import type { Progress } from '../contract';

/** Reads one value from the progress and renders again when it changes. On the server it is `empty`. */
export function useProgress<T extends string | number | boolean>(progress: Progress, read: (progress: Progress) => T, empty: T): T {
  return useSyncExternalStore(
    progress.subscribe,
    () => read(progress),
    () => empty,
  );
}
