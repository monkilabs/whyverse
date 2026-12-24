// The public types of universe.black-holes. Kept when the code is rebuilt:
// change it together with SPEC.md. `src` exports the chapter by default;
// `src/ray` exports `traceRay`, `TARGETS` and `judge`.
import type { Judge } from '@story/lab/contract';

export interface Ray {
  /** In radii of the horizon, with the hole in the middle. Light comes from the left. */
  path: readonly { x: number; y: number }[];
  /** How far it was turned towards the hole, in degrees. Null when it fell in. */
  bend: number | null;
}

/** `aim`: how far beside the hole the light would pass if nothing bent it. */
export type TraceRay = (aim: number) => Ray;

/** What each level asks for: by how many degrees the light has to turn, and how exactly. */
export type Targets = Readonly<Record<string, { bend: number; within: number }>>;

/** Levels `nudge`, `corner`, `back`, `edge`; the setting is `aim`. */
export type RayJudge = Judge;
