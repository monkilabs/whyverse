// The public types of universe.galaxies. Kept when the code is rebuilt: change
// it together with SPEC.md. `src` exports the chapter by default; `src/sorter`
// exports `ANSWERS` and `judge`.
import type { Judge } from '@story/lab/contract';

export type GalaxyShape = 'spiral' | 'barred' | 'elliptical' | 'irregular';

/** Which drawer each picture belongs in, by level. */
export type Answers = Readonly<Record<string, GalaxyShape>>;

/** Levels `whirl`, `egg`, `bar`, `mess`, `edge`; the setting is `shape`. */
export type SorterJudge = Judge;
