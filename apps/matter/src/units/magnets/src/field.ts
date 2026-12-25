import type { Compasses, NeedleJudge, NeedleOf } from '../contract';

export const COMPASSES: Compasses = {
  above: { at: [0, 1], wish: 0 },
  beside: { at: [1, 0], wish: 0 },
  corner: { at: [0.94, 0.94], wish: 0 },
  far: { at: [1.45, 0.6], wish: 90 },
};

const RAD = Math.PI / 180;
/** The field of a small magnet mirrors its direction at the line to the compass, and stretches it along that line by two. */
function mirror([x, y]: readonly [number, number], angle: number, stretch: number): number {
  const line = Math.atan2(x, y);
  const off = angle * RAD - line;
  return ((line + Math.atan2(-Math.sin(off), stretch * Math.cos(off))) / RAD + 720) % 360;
}
export const needleOf: NeedleOf = (at, turn) => mirror(at, turn, 2);

/** How far the magnet may be off, in degrees. */
const NEAR = 10;

export const judge: NeedleJudge = (level, settings) => {
  const compass = COMPASSES[level];
  if (!compass) throw new Error(`Turn the needle has no level called ${level}`);
  const best = mirror(compass.at, compass.wish, 0.5);
  const left = ((((best - Number(settings['turn'])) % 360) + 540) % 360) - 180;
  if (Math.abs(left) <= NEAR) return 'won';
  return left > 0 ? 'right' : 'left';
};
