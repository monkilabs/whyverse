import type { CurveJudge, CurveLevel, SpeedAt } from '../contract';

export const LEVELS: Readonly<Record<string, CurveLevel>> = {
  naive: { stars: 60, dark: 0, seen: 0.35 },
  flat: { stars: 55, dark: 60, seen: 1 },
  dwarf: { stars: 5, dark: 45, seen: 1 },
  bright: { stars: 85, dark: 75, seen: 1 },
};

/**
 * The stars lie close to the middle: their pull grows fast and then falls off with the distance.
 * Dark matter is a wide ball: its pull keeps growing towards a steady speed.
 * Speeds from two pulls add up as their squares do.
 */
export const speedAt: SpeedAt = ({ stars, dark }, out) => {
  const r = Math.max(out, 0) * 10;
  const inner = (stars * 7 * r ** 2) / (r ** 2 + 0.9) ** 1.5;
  const halo = dark * 1.55 * (r === 0 ? 0 : 1 - (2.4 / r) * Math.atan(r / 2.4));
  return Math.sqrt(inner + halo);
};

export const judge: CurveJudge = (id, settings) => {
  const level = LEVELS[id];
  if (!level) throw new Error(`The dark matter puzzle has no level called ${id}`);
  const mine = { stars: Number(settings['stars']), dark: Number(settings['dark']) };
  /** How far off the line is at a distance, as a share of the measured speed. */
  const off = (out: number) => speedAt(mine, out) / speedAt(level, out) - 1;
  const [inner, outer] = [off(0.12), off(level.seen)];
  // Only the part near the middle is in view here, and only stars can be added.
  if (level.dark === 0) return Math.abs(outer) <= 0.045 && Math.abs(inner) <= 0.06 ? 'won' : outer < 0 ? 'inner-more' : 'inner-less';
  if (Math.abs(outer) > 0.045) return outer < 0 ? 'outer-more' : 'outer-less';
  if (Math.abs(inner) > 0.06) return inner < 0 ? 'inner-more' : 'inner-less';
  return 'won';
};
