import type { Limits, LimitsJudge } from '../contract';

export const LIMITS: Limits = { mercury: 4.2, lead: 7.2, niobium: 9.2, ceramic: 30 };
export const STEPS = [2, 4, 6, 8, 10, 15, 20, 28, 35, 77] as const;

/** The coldest and the warmest step that will do, for each level. */
const WANTED: Record<string, readonly [number, number]> = { all: [4, 4], two: [8, 8], one: [10, 10], warm: [28, 28] };
/** Up to here, whoever should float does. */
const HOLDS: Record<string, number> = { all: LIMITS.mercury, two: LIMITS.niobium, one: LIMITS.ceramic, warm: LIMITS.ceramic };

export const judge: LimitsJudge = (level, settings) => {
  const wanted = WANTED[level];
  if (!wanted) throw new Error(`Who still floats has no level called ${level}`);
  const kelvin = Number(settings['kelvin']);
  if (kelvin > HOLDS[level]!) return 'colder';
  if (kelvin < wanted[0]) return 'warmer';
  return kelvin > wanted[1] ? 'cooler' : 'won';
};
