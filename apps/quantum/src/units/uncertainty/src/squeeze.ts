import type { BlurOf, Gates, SqueezeJudge } from '../contract';

export const blurOf: BlurOf = (width, mass) => 1 / (2 * width * mass);

export const GATES: Record<string, Gates> = {
  narrow: { place: 0.5, speed: null },
  steady: { place: null, speed: 0.25 },
  both: { place: 0.8, speed: 0.65 },
  heavy: { place: 0.3, speed: 0.3 },
};

export const judge: SqueezeJudge = (level, settings) => {
  const gates = GATES[level];
  if (!gates) throw new Error(`Squeeze it has no level called ${level}`);
  const width = Number(settings['width']);
  const wide = gates.place !== null && width > gates.place + 1e-9;
  const fast = gates.speed !== null && blurOf(width, Number(settings['mass'])) > gates.speed + 1e-9;
  return wide && fast ? 'neither' : wide ? 'wide' : fast ? 'fast' : 'won';
};
