'use client';

import { useState } from 'react';
import { createProgress, type Progress } from '@learning';

function browserStore(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null; // Storage is turned off. Even touching it throws.
  }
}

/** This visitor's stars, kept in this browser. Every page of a site reads the same ones. */
export function useVisitorProgress(site: string): Progress {
  const [progress] = useState(() => createProgress(site, browserStore()));
  return progress;
}
