// The public types of universe.exoplanets. Kept when the code is rebuilt:
// change it together with SPEC.md. `src` exports the chapter by default;
// `src/hunter` exports `LEVELS`, `brightness`, `measure` and `judge`.
import type { Judge } from '@story/lab/contract';

export interface Planet {
  /** Compared with Earth's diameter. */
  size: number;
  /** One trip around the star, in days. */
  orbit: number;
}

export interface HunterLevel extends Planet {
  /** The star's diameter, compared with the Sun's. */
  star: number;
  /** How much each measurement is off, as a share of the dip. */
  wobble: number;
}

/** The star's light on a day, 1 without a planet in front of it. */
export type Brightness = (planet: Planet, star: number, day: number) => number;
/** What a telescope measures over 20 days: always the same dots for a level. */
export type Measure = (level: string) => readonly { day: number; light: number }[];
/** Levels `big`, `rhythm`, `both`, `earth`; the settings are `size` and `orbit`. */
export type HunterJudge = Judge;
