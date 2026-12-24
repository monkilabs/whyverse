import type { JumpOf, LadderJudge, LadderLevel, Steps } from '../contract';

/** What it takes to tear hydrogen's electron off its lowest step, in eV. */
export const FREE = 13.6;

/** 13.6 × (1 − 1/n²), rounded to a tenth, so that the numbers on the picture add up. */
const step = (n: number) => Math.round(FREE * (1 - 1 / n ** 2) * 10) / 10;
export const STEPS: Steps = [step(1), step(2), step(3), step(4), step(5)];

export const LEVELS: Record<string, LadderLevel> = {
  first: { from: 1, to: 2 },
  two: { from: 1, to: 3 },
  red: { from: 2, to: 3 },
  out: { from: 1, to: null },
};

const height = (n: number) => STEPS[n - 1] ?? 0;

export const jumpOf: JumpOf = (from, energy) => {
  const to = height(from) + energy;
  if (to >= FREE - 0.01) return 'free';
  const at = STEPS.findIndex((high, i) => i >= from && Math.abs(high - to) < 0.05);
  return at < 0 ? null : at + 1;
};

export const judge: LadderJudge = (id, settings) => {
  const level = LEVELS[id];
  if (!level) throw new Error(`Hit the step has no level called ${id}`);
  const energy = Number(settings['energy']);
  const jump = jumpOf(level.from, energy);
  if (jump === (level.to ?? 'free')) return 'won';
  if (jump === 'free') return 'gone';
  if (jump !== null) return 'other';
  const wanted = (level.to ? height(level.to) : FREE) - height(level.from);
  return energy < wanted ? 'weak' : 'strong';
};
