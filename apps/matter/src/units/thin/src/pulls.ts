import type { PullsJudge, Sheets, SheetsAfter } from '../contract';

export const SHEETS: Sheets = { flake: 8, speck: 500, line: 20_000, lead: 3_000_000 };

// Halving and rounding up, again and again, gives the same as doing both once.
export const sheetsAfter: SheetsAfter = (sheets, pulls) => Math.ceil(sheets / 2 ** pulls);

export const judge: PullsJudge = (level, settings) => {
  const sheets = SHEETS[level];
  if (sheets === undefined) throw new Error(`How many pulls has no level called ${level}`);
  const pulls = Number(settings['pulls']);
  if (sheetsAfter(sheets, pulls) > 1) return 'more';
  return pulls > 0 && sheetsAfter(sheets, pulls - 1) === 1 ? 'less' : 'won';
};
