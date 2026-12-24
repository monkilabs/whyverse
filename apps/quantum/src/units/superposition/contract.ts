// The public types of quantum.superposition. Kept when the code is rebuilt:
// change it together with SPEC.md. `src` exports the chapter by default;
// `src/turns` exports `TURNS`, `chanceOf`, `WANTED` and `judge`.
import type { Judge } from '@story/lab/contract';

/** The chance of "tails" after this many equal turns from "heads", in degrees: from 0 to 1. */
export type ChanceOf = (turn: number, times: number) => number;

/** Levels `half`, `twice`, `quarter`, `small`; the settings are `turn` (degrees) and `times`. */
export type TurnsJudge = Judge;
