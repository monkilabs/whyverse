import type { CircuitJudge, LampOn, Rules } from '../contract';

export const lampOn: LampOn = ({ wiring, a: first, b: second }, a, b) => {
  const [one, two] = [(first === 'closes-a') === a, (second === 'closes-b') === b];
  return wiring === 'row' ? one && two : one || two;
};

export const RULES: Rules = {
  both: (a, b) => a && b,
  either: (a, b) => a || b,
  neither: (a, b) => !a && !b,
  only: (a, b) => a && !b,
};

/** Everything that two buttons can do. */
export const CASES = [
  { id: 'none', a: false, b: false },
  { id: 'a', a: true, b: false },
  { id: 'b', a: false, b: true },
  { id: 'ab', a: true, b: true },
] as const;

export const judge: CircuitJudge = (level, settings) => {
  const rule = RULES[level];
  if (!rule) throw new Error(`Make it decide has no level called ${level}`);
  return CASES.find(({ a, b }) => lampOn(settings, a, b) !== rule(a, b))?.id ?? 'won';
};
