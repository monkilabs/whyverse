import type { Charges, Room, SeatsJudge } from '../contract';

export const ROOM: Room = [2, 8, 8];
export const CHARGES: Charges = { helium: 2, carbon: 6, neon: 10, sodium: 11 };

export const judge: SeatsJudge = (level, settings) => {
  const charge = CHARGES[level];
  if (charge === undefined) throw new Error(`Take a seat has no level called ${level}`);
  const rows = ['first', 'second', 'third'].map((row) => Number(settings[row] ?? 0));
  if (rows.some((electrons, row) => electrons > ROOM[row]!)) return 'full';
  const sum = rows.reduce((all, electrons) => all + electrons, 0);
  if (sum !== charge) return sum < charge ? 'few' : 'many';
  // Somebody sits above a row that isn't full.
  const high = rows.some((electrons, row) => electrons > 0 && rows.slice(0, row).some((below, i) => below < ROOM[i]!));
  return high ? 'low' : 'won';
};
