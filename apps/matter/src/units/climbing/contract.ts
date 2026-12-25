// The public types of matter.climbing. Kept when the code is rebuilt: change it together
// with SPEC.md. `src` exports the chapter by default; `src/waves` exports `MASSES`,
// `waveOf` and `judge`.
import type { Judge } from '@story/lab/contract';

/** The mass of each level's atom. Hydrogen is 1. */
export type Masses = Readonly<Record<string, number>>;

/** How wide an atom's wave is, in atoms of helium. */
export type WaveOf = (kelvin: number, mass: number) => number;

/** Levels `cool`, `crowd`, `heavy`, `both`; the settings are `kelvin` and `gap`. */
export type WavesJudge = Judge;
