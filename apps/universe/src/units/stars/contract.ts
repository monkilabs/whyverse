// The public types of universe.stars. Kept when the code is rebuilt: change
// it together with SPEC.md. `src` exports the chapter by default; `src/maker`
// exports `MASSES`, `starOf` and `judge`.
import type { Judge } from '@story/lab/contract';

export type StarEnd = 'white' | 'neutron' | 'hole';

/** What becomes of a star, from its mass alone. */
export interface StarFate {
  /** Its surface, in °C. */
  heat: number;
  /** How long it shines, in millions of years. */
  life: number;
  end: StarEnd;
  colour: string;
  /** Its radius compared with the Sun's. */
  size: number;
}

/** In masses of the Sun, from light to heavy. */
export type Masses = readonly [number, ...number[]];
export type StarOf = (mass: number) => StarFate;

/** Levels `old`, `blue`, `pulsar`, `hole`; the setting is `mass`. */
export type MakerJudge = Judge;
