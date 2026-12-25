// The public types of universe.neutrinos. Kept when the code is rebuilt: change it
// together with SPEC.md. `src` exports the chapter by default; `src/trail` exports
// `flashesOf`, `TRUTH`, `sideOf` and `judge`.
import type { Judge } from '@story/lab/contract';

/** One sensor that saw light. `x` runs to the right and `y` upwards, both from the middle of the picture, in steps of the grid. */
export interface Flash {
  x: number;
  y: number;
  /** When it saw the light: 0 for the first of the level, 1 for the last. */
  at: number;
  /** It flashed by itself, not because of the neutrino. */
  false?: true;
}

export type FlashesOf = (level: string) => readonly Flash[];

/** Where on the edge of the picture, as on a compass: `n` is the top. */
export type SideName = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
export type SideOf = (x: number, y: number) => SideName;

/** Where the neutrino of each level comes from, in degrees clockwise from the top. */
export type Truth = Readonly<Record<string, number>>;

/** Levels `clear`, `below`, `noise`, `faint`; the setting is `from`, in the same degrees. */
export type TrailJudge = Judge;
