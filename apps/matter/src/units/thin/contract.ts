// The public types of matter.thin. Kept when the code is rebuilt: change it together
// with SPEC.md. `src` exports the chapter by default; `src/pulls` exports `SHEETS`,
// `sheetsAfter` and `judge`.
import type { Judge } from '@story/lab/contract';

/** How many sheets each level starts with. */
export type Sheets = Readonly<Record<string, number>>;

/** How many of them are left on the tape after so many pulls. */
export type SheetsAfter = (sheets: number, pulls: number) => number;

/** Levels `flake`, `speck`, `line`, `lead`; the setting is `pulls`. */
export type PullsJudge = Judge;
