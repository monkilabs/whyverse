import type { Brightness, HunterJudge, HunterLevel, Measure } from '../contract';

export const DAYS = 20;
/** The Sun is 109 times as wide as Earth. */
const SUN = 109;

export const LEVELS: Readonly<Record<string, HunterLevel>> = {
  big: { size: 11, orbit: 4, star: 1, wobble: 0 },
  rhythm: { size: 9, orbit: 6.4, star: 1, wobble: 0 },
  both: { size: 5, orbit: 3.3, star: 0.6, wobble: 0.1 },
  // TRAPPIST-1 e: 0.92 Earths, 6.1 days, and a star not much larger than Jupiter.
  earth: { size: 0.9, orbit: 6.1, star: 0.12, wobble: 0.28 },
};

const levelOf = (id: string): HunterLevel => {
  const level = LEVELS[id];
  if (!level) throw new Error(`Planet hunter has no level called ${id}`);
  return level;
};

/** How long a pass in front of the star lasts, as a share of a trip around it. */
const PASS = 0.07;

export const brightness: Brightness = ({ size, orbit }, star, day) => {
  // The first pass comes after 0.4 of a trip.
  const phase = (((day / orbit - 0.4) % 1) + 1.5) % 1;
  const off = Math.abs(phase - 0.5) / (PASS / 2);
  const depth = (size / (star * SUN)) ** 2;
  // The planet slides in and out at the edges: the dip has slopes.
  return 1 - depth * Math.min(1, Math.max(0, (1 - off) / 0.3));
};

export const measure: Measure = (id) => {
  const level = levelOf(id);
  const depth = (level.size / (level.star * SUN)) ** 2;
  return Array.from({ length: 321 }, (_, i) => {
    const day = (i / 320) * DAYS;
    // Looks random, and is the same on every visit.
    const luck = ((Math.sin(i * 127.1 + 3) * 43758.5453) % 1) * level.wobble * depth;
    return { day, light: brightness(level, level.star, day) + luck };
  });
};

export const judge: HunterJudge = (id, settings) => {
  const level = levelOf(id);
  const size = Number(settings['size']) / level.size;
  const orbit = Number(settings['orbit']) / level.orbit;
  if (orbit < 0.975) return 'quick';
  if (orbit > 1.025) return 'slow';
  if (size < 0.88) return 'small';
  return size > 1.13 ? 'large' : 'won';
};
