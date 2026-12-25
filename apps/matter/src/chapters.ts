import type { ChapterEntry } from '@story/types';

/** In the order of the journey: first what is under our feet and in our glass, then what we built with it, then the cold and the thin. */
export const CHAPTERS: readonly [ChapterEntry, ...ChapterEntry[]] = [
  { id: 'solid', cover: 'push', levels: ['helium', 'carbon', 'neon', 'sodium'] },
  { id: 'water', cover: 'ice', levels: ['melt', 'half', 'boil', 'gone'] },
  { id: 'magnets', cover: 'spins', levels: ['above', 'beside', 'corner', 'far'] },
  { id: 'switch', cover: 'chip', levels: ['both', 'either', 'neither', 'only'] },
  { id: 'light', cover: 'led', levels: ['white', 'yellow', 'violet', 'candle'] },
  { id: 'floating', cover: 'float', levels: ['all', 'two', 'one', 'warm'] },
  { id: 'climbing', cover: 'cup', levels: ['cool', 'crowd', 'heavy', 'both'] },
  { id: 'thin', cover: 'net', levels: ['flake', 'speck', 'line', 'lead'] },
];
