// The public types of quantum.how-small. Kept when the code is rebuilt: change
// it together with SPEC.md. `src` exports the chapter by default; `src/zoom`
// exports `THINGS`, `POWERS` and `judge`.
import type { Judge } from '@story/lab/contract';

export type ThingId = 'child' | 'ant' | 'cell' | 'virus' | 'atom' | 'core';

export interface Thing {
  id: ThingId;
  /** Its size is 10 to the power of minus this, in metres. */
  power: number;
}

/** From large to small. */
export type Things = readonly [Thing, ...Thing[]];

/** Levels `cell`, `virus`, `atom`, `core`; the setting is `power`, 0 to 15. */
export type ZoomJudge = Judge;
