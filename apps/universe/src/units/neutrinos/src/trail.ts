import type { Flash, FlashesOf, SideName, SideOf, TrailJudge, Truth } from '../contract';

export const TRUTH: Truth = { clear: 55, below: 200, noise: 290, faint: 130 };

/** How far the arrow may be off, in degrees. */
const NEAR = 10;
const [COLUMNS, ROWS] = [7, 4];
/** Light goes ahead at an angle, so a sensor beside the way sees it later than one on it. */
const BESIDE = 0.88;

/** Sensors that flash by themselves, as x, y and time. None of them is on the way. */
const NOISE = [[-5, -3, 0.1], [3, -4, 0.35], [6, 1, 0.8], [0, 4, 0.55], [1, -3, 0.95], [-3, -2, 0.2], [4, 3, 0.05]] as const;

export const flashesOf: FlashesOf = (level) => {
  const from = TRUTH[level];
  if (from === undefined) throw new Error(`Where did it come from has no level called ${level}`);
  const turn = (from * Math.PI) / 180;
  // The way it flies: away from where it came from.
  const [wx, wy] = [-Math.sin(turn), -Math.cos(turn)];
  const seen: Flash[] = [];
  for (let x = -COLUMNS; x <= COLUMNS; x++)
    for (let y = -ROWS; y <= ROWS; y++) {
      const along = x * wx + y * wy;
      const beside = Math.abs(x * wy - y * wx);
      if (beside <= 0.8) seen.push({ x, y, at: along + beside * BESIDE });
    }
  const kept = level === 'faint' ? seen.filter((_, i) => i % 3 === 0) : seen;
  const times = kept.map(({ at }) => at);
  const [first, last] = [Math.min(...times), Math.max(...times)];
  const flashes = kept.map((flash) => ({ ...flash, at: (flash.at - first) / (last - first) }));
  if (level !== 'noise') return flashes;
  const taken = new Set(flashes.map(({ x, y }) => `${x},${y}`));
  return [...flashes, ...NOISE.filter(([x, y]) => !taken.has(`${x},${y}`)).map(([x, y, at]): Flash => ({ x, y, at, false: true }))];
};

const SIDES: readonly SideName[] = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];
export const sideOf: SideOf = (x, y) => SIDES[Math.round((Math.atan2(x, y) / (Math.PI * 2)) * 8 + 8) % 8]!;

export const judge: TrailJudge = (level, settings) => {
  const truth = TRUTH[level];
  if (truth === undefined) throw new Error(`Where did it come from has no level called ${level}`);
  // From -180 to 180: how far clockwise the arrow still has to go.
  const left = ((((truth - Number(settings['from'])) % 360) + 540) % 360) - 180;
  if (Math.abs(left) <= NEAR) return 'won';
  if (180 - Math.abs(left) <= NEAR) return 'back';
  return left > 0 ? 'right' : 'left';
};
