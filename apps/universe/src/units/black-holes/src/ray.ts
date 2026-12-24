import type { Ray, RayJudge, Targets, TraceRay } from '../contract';

/** The part of the way that a picture can show, in radii of the horizon. */
const SEEN = 20;

/**
 * Follows light around a hole that doesn't spin. The equation is Einstein's: with u = 1/r in units
 * of the horizon, u'' = 1.5 u² - u, where each ' is a step in the angle around the hole.
 * The light comes from infinitely far away, where u is 0, and leaves when u is 0 again.
 */
export const traceRay: TraceRay = (aim): Ray => {
  const step = 0.002;
  const pull = (v: number) => 1.5 * v * v - v;
  const path = [{ x: -SEEN, y: aim }];
  let angle = Math.PI;
  let u = 0;
  // How fast 1/r changes with the angle.
  let speed = 1 / aim;
  for (let i = 0; i < 20_000; i++) {
    // Half a step of speed, a step of place, half a step of speed: keeps the energy.
    speed += (pull(u) * step) / 2;
    const before = u;
    u += speed * step;
    speed += (pull(u) * step) / 2;
    angle -= step;
    const at = { x: Math.cos(angle) / u, y: Math.sin(angle) / u };
    if (u >= 1) return { path: [...path, { x: Math.cos(angle), y: Math.sin(angle) }], bend: null };
    if (u <= 0) {
      // Between the last two steps it was exactly 0. Without a hole, that would be half a turn after the start.
      const end = angle + step * (u / (u - before));
      return { path, bend: (-end * 180) / Math.PI };
    }
    if (u * SEEN > 1 && (i % 8 === 0 || u * SEEN < 1.02)) path.push(at);
  }
  // Only a ray aimed at the very edge circles for longer than this.
  return { path, bend: Infinity };
};

/** By how many degrees each level's light has to turn, and how exactly. */
export const TARGETS: Targets = {
  nudge: { bend: 24, within: 3 },
  corner: { bend: 90, within: 8 },
  back: { bend: 180, within: 20 },
  edge: { bend: 270, within: 45 },
};

export const judge: RayJudge = (level, settings) => {
  const target = TARGETS[level];
  if (!target) throw new Error(`Bend the light has no level called ${level}`);
  const { bend } = traceRay(Number(settings['aim']));
  if (bend === null) return 'fell';
  if (Math.abs(bend - target.bend) <= target.within) return 'won';
  return bend < target.bend ? 'little' : 'much';
};
