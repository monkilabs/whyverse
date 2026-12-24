import type { Chirp, ChirpJudge, ChirpLevel, Heard } from '../contract';

/** The picture shows a fifth of a second. The crash comes at this share of it. */
const CRASH = 0.9;
const SECONDS = 0.2;

export const LEVELS: Readonly<Record<string, ChirpLevel>> = {
  first: { mass: 60, near: 7, noise: 0 },
  light: { mass: 20, near: 7, noise: 0 },
  quiet: { mass: 44, near: 3, noise: 0 },
  noise: { mass: 34, near: 5, noise: 0.75 },
};

const levelOf = (id: string): ChirpLevel => {
  const level = LEVELS[id];
  if (!level) throw new Error(`Match the chirp has no level called ${id}`);
  return level;
};

/** How far the wave has turned, in radians, so many seconds before the crash. Einstein's formula for two equal masses. */
export function phaseOf(mass: number, before: number): number {
  // What counts is the "chirp mass": for two equal ones, 0.435 of the total.
  const pitch = 134 * (1.21 / (mass * 0.435)) ** (5 / 8);
  return 2 * Math.PI * pitch * (8 / 5) * before ** (5 / 8);
}

export const chirp: Chirp = ({ mass, near }, moment) => {
  const before = (CRASH - moment) * SECONDS;
  const loud = near / 10;
  // The last black hole rings out like a bell, very briefly.
  if (before <= 0.0004) return loud * Math.exp(((before - 0.0004) * 14_000) / mass) * Math.cos(phaseOf(mass, 0.0004) + ((before - 0.0004) * 70_000) / mass);
  return loud * Math.min(1, (0.0016 / before) ** 0.25) * Math.cos(phaseOf(mass, before));
};

export const heard: Heard = (id, moment) => {
  const level = levelOf(id);
  // A rumble made of many tones that don't belong together.
  const rumble = [13.7, 29.3, 41.9, 57.1, 83.3, 111.7, 149.1].reduce((sum, tone, i) => sum + Math.sin(moment * tone * 6.283 + i * i * 1.7) / (1 + i * 0.25), 0);
  return chirp(level, moment) + (rumble / 3.2) * level.noise * (level.near / 10);
};

export const judge: ChirpJudge = (id, settings) => {
  const level = levelOf(id);
  const mass = Number(settings['mass']) / level.mass;
  const near = Number(settings['near']) / level.near;
  if (mass < 0.93) return 'heavier';
  if (mass > 1.07) return 'lighter';
  if (near < 0.8) return 'louder';
  return near > 1.2 ? 'quieter' : 'won';
};
