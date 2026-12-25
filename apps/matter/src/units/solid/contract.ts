// The public types of matter.solid. Kept when the code is rebuilt: change it together
// with SPEC.md. `src` exports the chapter by default; `src/seats` exports `ROOM`,
// `CHARGES` and `judge`.
import type { Judge } from '@story/lab/contract';

/** How many electrons fit into each row, from the lowest up. */
export type Room = readonly [number, number, number];

/** The charges in the nucleus of each level's atom. */
export type Charges = Readonly<Record<string, number>>;

/** Levels `helium`, `carbon`, `neon`, `sodium`; the settings are the electrons in the rows `first`, `second` and `third`. */
export type SeatsJudge = Judge;
