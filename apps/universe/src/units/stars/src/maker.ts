import type { MakerJudge, Masses, StarEnd, StarFate, StarOf } from '../contract';

/** Mass, surface in °C, life in millions of years, radius: rounded values for stars that burn hydrogen. */
const TABLE = [
  [0.1, 2500, 5_000_000, 0.13], [0.2, 2900, 1_500_000, 0.22], [0.3, 3100, 600_000, 0.3], [0.5, 3500, 150_000, 0.48], [0.8, 4900, 20_000, 0.76],
  [1, 5500, 10_000, 1], [1.5, 6800, 3_000, 1.5], [2, 8300, 1_200, 1.8], [3, 11_000, 400, 2.3], [5, 15_000, 110, 3], [8, 21_000, 40, 4],
  [10, 25_000, 24, 4.6], [15, 29_000, 13, 5.6], [20, 33_000, 9, 6.6], [25, 36_000, 7, 7.5], [40, 41_000, 5, 10], [60, 44_000, 4, 12],
] as const;

export const MASSES: Masses = [TABLE[0][0], ...TABLE.slice(1).map(([mass]) => mass)];

const COLOURS: readonly [number, string][] = [[3000, '#ff6a3a'], [4500, '#ffa04d'], [6000, '#ffe08a'], [8000, '#fff6e4'], [12_000, '#cfe0ff'], [Infinity, '#8fb8ff']];

const endOf = (mass: number): StarEnd => (mass < 8 ? 'white' : mass <= 20 ? 'neutron' : 'hole');

export const starOf: StarOf = (mass): StarFate => {
  // The last row that is not heavier, so that any mass gives an answer.
  const [, heat, life, size] = TABLE.findLast(([from]) => from <= mass) ?? TABLE[0];
  return { heat, life, size, end: endOf(mass), colour: COLOURS.find(([below]) => heat < below)?.[1] ?? '#8fb8ff' };
};

export const judge: MakerJudge = (level, settings) => {
  const mass = Number(settings['mass']);
  const { heat, life, end } = starOf(mass);
  switch (level) {
    case 'old':
      return life > 100_000 ? 'won' : 'short';
    case 'blue':
      if (heat <= 10_000) return 'cool';
      return life >= 100 ? 'won' : 'short';
    case 'pulsar':
      return end === 'neutron' ? 'won' : end === 'white' ? 'light' : 'heavy';
    case 'hole':
      return end === 'hole' ? 'won' : end === 'white' ? 'light' : 'neutron';
    default:
      throw new Error(`Star maker has no level called ${level}`);
  }
};
