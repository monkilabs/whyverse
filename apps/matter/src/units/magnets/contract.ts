// The public types of matter.magnets. Kept when the code is rebuilt: change it together
// with SPEC.md. `src` exports the chapter by default; `src/field` exports `COMPASSES`,
// `needleOf` and `judge`.
import type { Judge } from '@story/lab/contract';

/** From the magnet to the compass: to the right and up. */
export type Place = readonly [x: number, y: number];

export interface Compass {
  at: Place;
  /** Where its needle should point, in degrees clockwise from the top. */
  wish: number;
}
export type Compasses = Readonly<Record<string, Compass>>;

/** Where a needle at that place points, when the magnet's north points to `turn`. Both in degrees clockwise from the top. */
export type NeedleOf = (at: Place, turn: number) => number;

/** Levels `above`, `beside`, `corner`, `far`; the setting is `turn`. */
export type NeedleJudge = Judge;
