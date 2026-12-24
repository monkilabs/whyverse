// The public types of quantum.light. Kept when the code is rebuilt: change it
// together with SPEC.md. `src` exports the chapter by default; `src/ladder`
// exports `STEPS`, `FREE`, `jumpOf`, `LEVELS` and `judge`.
import type { Judge } from '@story/lab/contract';

/** The energies of hydrogen's electron in eV, counted from the lowest step. The first is step 1. */
export type Steps = readonly [number, ...number[]];

/** Where the electron sits and where it should go. Null: out of the atom. */
export interface LadderLevel {
  from: number;
  to: number | null;
}

/** The step that a photon of this energy lifts the electron to, `free`, or null when the photon flies past. */
export type JumpOf = (from: number, energy: number) => number | 'free' | null;

/** Levels `first`, `two`, `red`, `out`; the setting is `energy`, in eV. */
export type LadderJudge = Judge;
