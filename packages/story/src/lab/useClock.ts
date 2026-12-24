'use client';

import { useEffect, useState } from 'react';

/** Seconds since the picture came up, for games that move. Stands still when the visitor doesn't want motion. */
export function useClock(moving: boolean, still = 0): number {
  const [time, setTime] = useState(still);
  useEffect(() => {
    if (!moving) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      // Not a longer step than a tenth of a second, after a hidden tab.
      const step = last === null ? 0 : Math.min((now - last) / 1000, 0.1);
      last = now;
      setTime((before) => before + step);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [moving]);
  return time;
}
