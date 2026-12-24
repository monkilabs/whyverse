'use client';

import { useState } from 'react';
import { createProgress, type KeyValueStore, type Progress } from '@learning';

/** What the browser didn't want to keep. It lasts until the page is closed, on the way from chapter to chapter too. */
const refused = new Map<string, string>();

/** The browser's own store. Where a setting turns it off, even touching it throws. */
const visitorStore: KeyValueStore = {
  getItem(key) {
    if (refused.has(key)) return refused.get(key) ?? null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
      refused.delete(key);
    } catch {
      refused.set(key, value);
    }
  },
  removeItem(key) {
    refused.delete(key);
    window.localStorage.removeItem(key);
  },
};

/** This visitor's stars, kept in this browser. Every page of a site reads the same ones. */
export function useVisitorProgress(site: string): Progress {
  const [progress] = useState(() => createProgress(site, typeof window === 'undefined' ? null : visitorStore));
  return progress;
}
