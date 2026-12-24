// The public types of quantum.double-slit. Kept when the code is rebuilt:
// change it together with SPEC.md. `src` exports the chapter by default;
// `src/stripes` exports `widthOf`, `WANTED` and `judge`.
import type { Judge } from '@story/lab/contract';

/** How wide a stripe is: the length of the wave divided by the distance of the openings. */
export type WidthOf = (gap: number, wave: number) => number;

/** Levels `gap`, `wave`, `both`, `heavy`; the settings are `gap` (1 to 12) and `wave` (1 to 10). */
export type StripesJudge = Judge;
