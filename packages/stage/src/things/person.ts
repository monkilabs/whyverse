import { inBall, pick, specks, type SpecksLook } from './specks';
import type { Vec3 } from '../types';

/** A body, as balls and sticks: from, to, thickness, and how many of the points it gets. The head comes first. */
const LIMBS: readonly [Vec3, Vec3, number, number][] = [
  [[0, 0.80, 0], [0, 0.84, 0.01], 0.105, 1.5],
  [[0, 0.62, 0], [0, 0.70, 0], 0.05, 0.25],
  [[-0.17, 0.55, 0], [0.17, 0.55, 0], 0.07, 1.0],
  [[0, 0.5, 0.01], [0, 0.12, 0.01], 0.155, 3.2],
  [[-0.07, 0.02, 0], [0.07, 0.02, 0], 0.13, 1.2],
  [[-0.23, 0.52, 0], [-0.33, 0.24, 0.02], 0.052, 0.8], [[-0.33, 0.24, 0.02], [-0.38, -0.04, 0.09], 0.042, 0.7],
  [[0.23, 0.52, 0], [0.33, 0.24, 0.02], 0.052, 0.8], [[0.33, 0.24, 0.02], [0.38, -0.04, 0.09], 0.042, 0.7],
  [[-0.1, -0.02, 0], [-0.13, -0.46, 0.02], 0.082, 1.4], [[-0.13, -0.46, 0.02], [-0.14, -0.9, -0.02], 0.058, 1.2],
  [[0.1, -0.02, 0], [0.13, -0.46, 0.02], 0.082, 1.4], [[0.13, -0.46, 0.02], [0.14, -0.9, -0.02], 0.058, 1.2],
];
const ALL = LIMBS.reduce((sum, limb) => sum + limb[3], 0);

/** Somebody standing there, from -0.95 to 0.95, drawn with points on the skin, so that one can see through. */
export const person = (look: Partial<Pick<SpecksLook, 'count' | 'move' | 'noise'>> = {}) =>
  specks({
    count: 15000,
    make: (random) => {
      let left = random() * ALL;
      const [from, to, thick] = LIMBS.find((limb) => (left -= limb[3]) <= 0) ?? LIMBS[0]!;
      const out = inBall(random, 0);
      const s = random();
      const skin = 0.93 + random() * 0.07;
      return {
        at: [0, 1, 2].map((i) => from[i]! + (to[i]! - from[i]!) * s + out[i]! * thick * skin) as Vec3,
        colour: pick(random, ['#4fb9b4', '#94d2bd', '#2e8f98', '#cfeee4']),
        size: 0.007 + random() ** 6 * 0.012,
        strength: 0.55,
      };
    },
    ...look,
  });
