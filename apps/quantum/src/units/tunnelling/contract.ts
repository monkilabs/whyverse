// The public types of quantum.tunnelling. Kept when the code is rebuilt:
// change it together with SPEC.md. `src` exports the chapter by default;
// `src/barrier` exports `shareOf`, `WANTED` and `judge`.
import type { Judge } from '@story/lab/contract';

/**
 * The share of electrons, 0 to 1, that get through a wall 1 eV high.
 * `thick` is in nanometres, `energy` a share of the wall's height below 1.
 */
export type ShareOf = (thick: number, energy: number) => number;

/** Levels `half`, `energy`, `rare`; the settings are `thick` and `energy`. */
export type BarrierJudge = Judge;
