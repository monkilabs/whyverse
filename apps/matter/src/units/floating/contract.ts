// The public types of matter.floating. Kept when the code is rebuilt: change it together
// with SPEC.md. `src` exports the chapter by default; `src/limits` exports `LIMITS`,
// `STEPS` and `judge`.
import type { Judge } from '@story/lab/contract';

/** Up to how many degrees above absolute zero each material floats a magnet. */
export interface Limits {
  mercury: number;
  lead: number;
  niobium: number;
  ceramic: number;
}

/** Levels `all`, `two`, `one`, `warm`; the setting is `kelvin`. */
export type LimitsJudge = Judge;
