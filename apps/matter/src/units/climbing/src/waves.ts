import type { Masses, WaveOf, WavesJudge } from '../contract';

export const MASSES: Masses = { cool: 4, crowd: 4, heavy: 20, both: 7 };

/** 17.46 ångström for mass 1 at one degree (h / √(2πmkT)), and an atom of helium is about 3 ångström wide. */
export const waveOf: WaveOf = (kelvin, mass) => 5.82 / Math.sqrt(mass * kelvin);

/** How much wider than the gap a wave may be. */
const MOST = 1.12;

export const judge: WavesJudge = (level, settings) => {
  const mass = MASSES[level];
  if (mass === undefined) throw new Error(`Until they touch has no level called ${level}`);
  const share = waveOf(Number(settings['kelvin']), mass) / Number(settings['gap']);
  if (share < 1) return 'apart';
  return share > MOST ? 'over' : 'won';
};
