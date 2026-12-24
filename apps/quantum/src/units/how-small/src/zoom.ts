import type { Things, ZoomJudge } from '../contract';

export const THINGS: Things = [
  { id: 'child', power: 0 },
  { id: 'ant', power: 2 },
  { id: 'cell', power: 5 },
  { id: 'virus', power: 7 },
  { id: 'atom', power: 10 },
  { id: 'core', power: 14 },
];

export const POWERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as const;

export const judge: ZoomJudge = (level, settings) => {
  const wanted = THINGS.find((thing) => thing.id === level);
  if (!wanted) throw new Error(`Zoom in has no level called ${level}`);
  const power = Number(settings['power']);
  return power === wanted.power ? 'won' : power < wanted.power ? 'closer' : 'back';
};
