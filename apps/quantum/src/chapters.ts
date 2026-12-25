import type { ChapterEntry } from '@story/types';

/** In the order of the journey: first down to the smallest things, then what is strange there, then what it is good for. */
export const CHAPTERS: readonly [ChapterEntry, ...ChapterEntry[]] = [
  { id: 'how-small', cover: 'atoms', levels: ['cell', 'virus', 'atom', 'core'] },
  { id: 'light', cover: 'ladder', levels: ['first', 'two', 'red', 'out'] },
  { id: 'double-slit', cover: 'single', levels: ['gap', 'wave', 'both', 'heavy'] },
  { id: 'superposition', cover: 'cat', levels: ['half', 'twice', 'quarter', 'small'] },
  { id: 'uncertainty', cover: 'trade', levels: ['narrow', 'steady', 'both', 'heavy'] },
  { id: 'tunnelling', cover: 'wall', levels: ['half', 'energy', 'rare'] },
  { id: 'entanglement', cover: 'far', levels: ['beat', 'top', 'light'] },
  { id: 'antimatter', cover: 'trap', levels: ['speed', 'twin', 'plate', 'last'] },
  { id: 'machines', cover: 'computer', levels: ['four', 'sixteen', 'sixty'] },
];
