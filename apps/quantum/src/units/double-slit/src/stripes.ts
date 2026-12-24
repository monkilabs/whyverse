import type { StripesJudge, WidthOf } from '../contract';

export const widthOf: WidthOf = (gap, wave) => wave / gap;

/** The width of the stripes that each level asks for. */
export const WANTED: Record<string, number> = { gap: 6 / 3, wave: 2 / 6, both: 1, heavy: 1 / 8 };

/** Stripes that differ by less than this nobody can tell apart. */
const SAME = 0.06;

export const judge: StripesJudge = (level, settings) => {
  const wanted = WANTED[level];
  if (!wanted) throw new Error(`Match the stripes has no level called ${level}`);
  const ratio = widthOf(Number(settings['gap']), Number(settings['wave'])) / wanted;
  return Math.abs(ratio - 1) < SAME ? 'won' : ratio < 1 ? 'wider' : 'finer';
};
