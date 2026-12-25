// The public types of quantum.antimatter. Kept when the code is rebuilt: change it
// together with SPEC.md. `src` exports the chapter by default; `src/bend` exports
// `TRACKS`, `sideOf`, `radiiOf` and `judge`.
import type { Judge } from '@story/lab/contract';

export type Kind = 'electron' | 'positron';
/** `up` came from below, `down` from above. */
export type Way = 'up' | 'down';

export interface Track {
  kind: Kind;
  way: Way;
  speed: number;
  /** A lead plate lies across the middle. Behind it the particle has 0.55 of its speed. */
  plate: boolean;
}

/** What flew through the chamber in each level. */
export type Tracks = Readonly<Record<string, Track>>;

/** Where the track opens to: 1 is the right, -1 the left. */
export type SideOf = (kind: Kind, way: Way) => 1 | -1;

/** The radius of the upper and of the lower half, in units of the speed. */
export type RadiiOf = (track: Track) => { upper: number; lower: number };

/** Levels `speed`, `twin`, `plate`, `last`; the settings are `kind`, `way` and `speed`. */
export type BendJudge = Judge;
