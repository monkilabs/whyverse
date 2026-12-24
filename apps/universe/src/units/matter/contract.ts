// The public types of universe.matter. Kept when the code is rebuilt: change
// it together with SPEC.md. `src` exports the chapter by default; `src/curve`
// exports `LEVELS`, `speedAt` and `judge`.
import type { Judge } from '@story/lab/contract';

export interface Mix {
  /** From 0 to 100. */
  stars: number;
  dark: number;
}

export interface CurveLevel extends Mix {
  /** Only this share of the way out counts and is shown, 1 for all of it. */
  seen: number;
}

/** How fast stars go around at a distance from the middle: 0 is the middle, 1 the edge. */
export type SpeedAt = (mix: Mix, out: number) => number;
/** Levels `naive`, `flat`, `dwarf`, `bright`; the settings are `stars` and `dark`. */
export type CurveJudge = Judge;
