// The public types of matter.light. Kept when the code is rebuilt: change it together
// with SPEC.md. `src` exports the chapter by default; `src/mix` exports `WANTED` and `judge`.
import type { Judge } from '@story/lab/contract';

/** How bright each lamp is, from 0 to 10. */
export interface Mix {
  red: number;
  green: number;
  blue: number;
}
export type Wanted = Readonly<Record<string, Mix>>;

/** Levels `white`, `yellow`, `violet`, `candle`; the settings are `red`, `green` and `blue`. The hints are a lamp and `more` or `less`: `blue-more`. */
export type MixJudge = Judge;
