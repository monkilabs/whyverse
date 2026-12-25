import type { HeatJudge, State, StateOf } from '../contract';

/** Kilojoules for one kilogram: to melt it, to warm it by a degree, to boil it away. */
const [MELT, DEGREE, BOIL] = [334, 4.186, 2256];
const share = (part: number, whole: number) => Math.min(1, Math.max(0, part / whole));

export const stateOf: StateOf = (energy) => {
  const warming = energy - MELT;
  return { ice: 1 - share(energy, MELT), celsius: share(warming, DEGREE * 100) * 100, steam: share(warming - DEGREE * 100, BOIL) };
};

/** For each level: is it warm enough, and is it still not too warm? */
const LEVELS: Record<string, { enough(state: State): boolean; still(state: State, energy: number): boolean }> = {
  melt: { enough: ({ ice }) => ice === 0, still: ({ celsius }) => celsius <= 3 },
  half: { enough: ({ ice }) => ice <= 0.55, still: ({ ice }) => ice >= 0.45 },
  boil: { enough: ({ celsius }) => celsius >= 97, still: ({ steam }) => steam <= 0.01 },
  gone: { enough: ({ steam }) => steam >= 0.99, still: (_, energy) => energy <= MELT + DEGREE * 100 + BOIL + 50 },
};

export const judge: HeatJudge = (level, settings) => {
  const wanted = LEVELS[level];
  if (!wanted) throw new Error(`How much heat has no level called ${level}`);
  const energy = Number(settings['energy']);
  const state = stateOf(energy);
  if (!wanted.enough(state)) return 'more';
  return wanted.still(state, energy) ? 'won' : 'less';
};
