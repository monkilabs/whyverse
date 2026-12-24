// The public types of quantum.machines. Kept when the code is rebuilt: change
// it together with SPEC.md. `src` exports the chapter by default; `src/search`
// exports `DOORS`, `chanceAfter` and `judge`.
import type { Judge } from '@story/lab/contract';

/** How likely Grover's search shows the right one of `doors` doors after this many rounds: 0 to 1. */
export type ChanceAfter = (doors: number, rounds: number) => number;

/** Levels `four`, `sixteen`, `sixty`; the setting is `rounds`. */
export type SearchJudge = Judge;
