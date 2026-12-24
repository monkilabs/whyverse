'use client';

import { useState } from 'react';

/**
 * What the visitor has already measured in this level, one entry for each check. For pictures that
 * remember earlier tries: `value` is what the check at `tries` found.
 */
export function useSeen<T>(tries: number, value: T): readonly T[] {
  const [seen, setSeen] = useState<{ tries: number; values: readonly T[] }>({ tries, values: [] });
  if (seen.tries === tries) return seen.values;
  const next = { tries, values: [...seen.values, value] };
  setSeen(next);
  return next.values;
}
