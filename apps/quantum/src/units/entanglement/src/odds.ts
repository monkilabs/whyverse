import type { Kind, OddsJudge, PointsOf } from '../contract';

/** No pair that agreed beforehand can get more points: Bell's theorem. */
export const LIMIT = 2;
const BEST = 2 * Math.SQRT2;

export const kindOf = (level: string): Kind => (level === 'light' ? 'light' : 'spin');

export const pointsOf: PointsOf = (kind, angle) => {
  const x = (angle * (kind === 'light' ? 2 : 1) * Math.PI) / 180;
  return 3 * Math.cos(x) - Math.cos(3 * x);
};

/** Points that are enough. */
const ENOUGH: Record<string, number> = { beat: 2.4, top: BEST - 0.004, light: BEST - 0.004 };

export const judge: OddsJudge = (level, settings) => {
  const enough = ENOUGH[level];
  if (!enough) throw new Error(`Beat the odds has no level called ${level}`);
  const angle = Number(settings['angle']);
  const kind = kindOf(level);
  if (pointsOf(kind, angle) > enough) return 'won';
  return angle < (kind === 'light' ? 22.5 : 45) ? 'small' : 'large';
};
