'use client';

import { useEffect, useState } from 'react';
import type { Stop } from './types';

interface Press {
  /** How often the visitor pressed anything on this page. The picture shows each press once. */
  presses: number;
  /** Whether there was a press since the visitor came to this stop. */
  pressed: boolean;
  /** What a press does is still to be seen, so another one would change nothing. */
  done: boolean;
  press(): void;
}

/** The press at the current stop. The visitor finds each stop untouched, also when they come back. */
export function usePress({ id, toy }: Stop, moving: boolean): Press {
  const [presses, setPresses] = useState(0);
  const [here, setHere] = useState({ id, before: 0 });
  const [over, setOver] = useState(0);
  if (here.id !== id) setHere({ id, before: presses });

  const pressed = here.id === id && presses > here.before;
  const { lasts, again = false } = toy?.kind === 'press' ? toy : { lasts: 0 };
  // Without motion the picture keeps what the press did, so it is over only at the next stop.
  const done = pressed && lasts > 0 && (moving ? over < presses : !again);
  useEffect(() => {
    if (!done || !moving) return;
    const end = setTimeout(() => setOver(presses), lasts * 1000);
    return () => clearTimeout(end);
  }, [done, moving, presses, lasts]);

  return { presses, pressed, done, press: () => !done && setPresses(presses + 1) };
}
