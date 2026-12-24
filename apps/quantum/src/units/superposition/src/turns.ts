import type { ChanceOf, TurnsJudge } from '../contract';

export const TURNS = [15, 30, 45, 60, 75, 90, 120, 150, 180] as const;

export const chanceOf: ChanceOf = (turn, times) => Math.sin((turn * times * Math.PI) / 360) ** 2;

/** The chance of tails that each level asks for. */
export const WANTED: Record<string, number> = { half: 0.5, twice: 1, quarter: 0.25, small: 1 };

export const judge: TurnsJudge = (level, settings) => {
  const wanted = WANTED[level];
  if (!wanted) throw new Error(`Turn the coin has no level called ${level}`);
  const turn = Number(settings['turn']);
  const times = Number(settings['times']);
  if (level === 'small' && turn > 45) return 'large';
  const chance = chanceOf(turn, times);
  if (Math.abs(chance - wanted) < 0.005) return 'won';
  if ((turn * times) % 360 > 180) return 'far';
  return chance < wanted ? 'more' : 'less';
};
