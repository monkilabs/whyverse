import { START } from './types';

/** The share of the stars that flicker. The others keep still, as the brightest ones do on a calm night. */
const FLICKERS = 0.36;
/** Radians in a second: once around in about 48 minutes. */
const TURNS = 0.0022;

/** How one star flickers: its pace in radians in a second, and where in its rhythm it begins. A pace of 0 is a star that keeps still. */
export const flickerOf = (random: () => number): [pace: number, phase: number] => {
  const [luck, pace, phase] = [random(), random(), random()];
  return [luck < FLICKERS ? 1.2 + 2 * pace : 0, phase * Math.PI * 2];
};

/** How long the sky has been moving, and how far it has turned. A scene that stands still shows its first moment, and so does the still picture. */
export const skyAt = (time: number): { seconds: number; turned: number } => ({ seconds: time - START, turned: (time - START) * TURNS });
