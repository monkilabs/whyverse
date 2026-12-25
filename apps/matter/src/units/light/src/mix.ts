import type { MixJudge, Wanted } from '../contract';

export const WANTED: Wanted = {
  white: { red: 10, green: 10, blue: 10 },
  yellow: { red: 10, green: 10, blue: 0 },
  violet: { red: 6, green: 0, blue: 10 },
  candle: { red: 10, green: 6, blue: 2 },
};

export const judge: MixJudge = (level, settings) => {
  const wanted = WANTED[level];
  if (!wanted) throw new Error(`Mix the light has no level called ${level}`);
  const off = (['red', 'green', 'blue'] as const).map((lamp) => ({ lamp, by: wanted[lamp] - Number(settings[lamp]) }));
  const most = off.reduce((worst, each) => (Math.abs(each.by) > Math.abs(worst.by) ? each : worst));
  if (Math.abs(most.by) <= 1) return 'won';
  return `${most.lamp}-${most.by > 0 ? 'more' : 'less'}`;
};
