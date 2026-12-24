import type { ChanceAfter, SearchJudge } from '../contract';

export const DOORS: Record<string, number> = { four: 4, sixteen: 16, sixty: 64 };

export const chanceAfter: ChanceAfter = (doors, rounds) => Math.sin((2 * rounds + 1) * Math.asin(1 / Math.sqrt(doors))) ** 2;

export const judge: SearchJudge = (level, settings) => {
  const doors = DOORS[level];
  if (!doors) throw new Error(`Find the door has no level called ${level}`);
  const rounds = Number(settings['rounds']);
  // The top of the first wave. Later waves can be as high, and then they are as good.
  const first = Math.round(Math.PI / 4 / Math.asin(1 / Math.sqrt(doors)) - 0.5);
  if (chanceAfter(doors, rounds) >= chanceAfter(doors, first) - 1e-6) return 'won';
  return rounds < first ? 'few' : 'many';
};
