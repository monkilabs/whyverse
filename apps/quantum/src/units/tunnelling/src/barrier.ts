import type { BarrierJudge, ShareOf } from '../contract';

/** √(2m · 1 eV) / ħ for an electron, per nanometre. */
const DAMPING = 5.123;

/** The exact formula for a rectangular wall. */
export const shareOf: ShareOf = (thick, energy) => 1 / (1 + Math.sinh(DAMPING * Math.sqrt(1 - energy) * thick) ** 2 / (4 * energy * (1 - energy)));

/** How many of a hundred each level asks for: from, and up to but not including. The picture rounds to whole electrons, so `rare` is all that it shows as one. */
export const WANTED: Record<string, readonly [number, number]> = { half: [42.5, 57.5], energy: [15.5, 24.5], rare: [0.5, 1.5] };

export const judge: BarrierJudge = (level, settings) => {
  const wanted = WANTED[level];
  if (!wanted) throw new Error(`Through the wall has no level called ${level}`);
  const through = shareOf(Number(settings['thick']), Number(settings['energy'])) * 100;
  return through < wanted[0] ? 'few' : through >= wanted[1] ? 'many' : 'won';
};
