// The public types of matter.switch. Kept when the code is rebuilt: change it together
// with SPEC.md. `src` exports the chapter by default; `src/circuit` exports `lampOn`,
// `RULES` and `judge`.
import type { Judge, Settings } from '@story/lab/contract';

/** `wiring` is `row` or `side`, `a` is `closes-a` or `opens-a`, and `b` is `closes-b` or `opens-b`. */
export type LampOn = (circuit: Settings, a: boolean, b: boolean) => boolean;

/** When the lamp should be on, for each level: `both`, `either`, `neither`, `only`. */
export type Rules = Readonly<Record<string, (a: boolean, b: boolean) => boolean>>;

/** The hints name what is pressed: `none`, `a`, `b`, `ab`. */
export type CircuitJudge = Judge;
