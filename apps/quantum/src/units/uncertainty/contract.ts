// The public types of quantum.uncertainty. Kept when the code is rebuilt:
// change it together with SPEC.md. `src` exports the chapter by default;
// `src/squeeze` exports `blurOf`, `GATES` and `judge`.
import type { Judge } from '@story/lab/contract';

/**
 * How blurred the speed of a cloud is, at best. Both blurs are in units in which
 * width × blur × mass is never less than one half: Heisenberg's limit.
 */
export type BlurOf = (width: number, mass: number) => number;

/** The widest cloud and the largest blur of speed that each gate lets through. Null: that gate is open. */
export interface Gates {
  place: number | null;
  speed: number | null;
}

/** Levels `narrow`, `steady`, `both`, `heavy`; the settings are `width` and `mass`. */
export type SqueezeJudge = Judge;
