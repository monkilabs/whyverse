// The public types of universe.gravitational-waves. Kept when the code is
// rebuilt: change it together with SPEC.md. `src` exports the chapter by
// default; `src/chirp` exports `LEVELS`, `chirp`, `heard` and `judge`.
import type { Judge } from '@story/lab/contract';

export interface Pair {
  /** Of both black holes together, in masses of the Sun. */
  mass: number;
  /** From 1 to 10: a near pair is loud. */
  near: number;
}

export interface ChirpLevel extends Pair {
  /** How strong the detector's own rumble is, compared with the wave. */
  noise: number;
}

/** How far space is stretched at a moment, from 0 (start) to 1 (just after the crash). */
export type Chirp = (pair: Pair, moment: number) => number;
/** What the detector wrote down for a level: always the same. */
export type Heard = (level: string, moment: number) => number;
/** Levels `first`, `light`, `quiet`, `noise`; the settings are `mass` and `near`. */
export type ChirpJudge = Judge;
