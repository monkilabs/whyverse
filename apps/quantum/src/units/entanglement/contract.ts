// The public types of quantum.entanglement. Kept when the code is rebuilt:
// change it together with SPEC.md. `src` exports the chapter by default;
// `src/odds` exports `pointsOf`, `LIMIT` and `judge`.
import type { Judge } from '@story/lab/contract';

export type Kind = 'spin' | 'light';

/**
 * The points of a Bell test with four filters, each turned by the same angle from the last:
 * 3·cos(x) − cos(3x). x is the angle for spins, and twice the angle for photons.
 */
export type PointsOf = (kind: Kind, angle: number) => number;

/** Levels `beat`, `top`, `light`; the setting is `angle`, in degrees. */
export type OddsJudge = Judge;
