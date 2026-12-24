// The public types of universe.big-bang. Kept when the code is rebuilt: change
// it together with SPEC.md. `src` exports the chapter by default;
// `src/timeline` exports `MOMENTS`, `ANSWERS` and `judge`.
import type { Judge } from '@story/lab/contract';

/** What the window shows at a moment. */
export type Scene = 'soup' | 'nuclei' | 'fog' | 'clear' | 'dark' | 'stars' | 'galaxies' | 'sun' | 'today';

/** In order. The setting `time` is a place in this list; its name is in the texts. */
export type Moments = readonly [Scene, ...Scene[]];
/** The places that win a level. */
export type Answers = Readonly<Record<string, readonly number[]>>;
/** Levels `nuclei`, `clear`, `stars`, `home`. */
export type TimelineJudge = Judge;
