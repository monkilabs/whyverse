// The public types of matter.water. Kept when the code is rebuilt: change it together
// with SPEC.md. `src` exports the chapter by default; `src/heat` exports `stateOf` and `judge`.
import type { Judge } from '@story/lab/contract';

/** What became of a kilogram of ice. `ice` and `steam` are shares from 0 to 1; the rest is water. */
export interface State {
  ice: number;
  steam: number;
  celsius: number;
}
export type StateOf = (kilojoules: number) => State;

/** Levels `melt`, `half`, `boil`, `gone`; the setting is `energy`, in kilojoules. */
export type HeatJudge = Judge;
