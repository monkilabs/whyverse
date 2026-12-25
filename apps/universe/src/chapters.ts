import type { ChapterEntry } from '@story/types';

/** In the order of the journey, from home outwards. */
export const CHAPTERS: readonly [ChapterEntry, ...ChapterEntry[]] = [
  { id: 'solar-system', cover: 'saturn', levels: ['moon', 'venus', 'mars', 'saturn', 'neptune'] },
  { id: 'stars', cover: 'cradle', levels: ['old', 'blue', 'pulsar', 'hole'] },
  { id: 'exoplanets', cover: 'crowd', levels: ['big', 'rhythm', 'both', 'earth'] },
  { id: 'black-holes', cover: 'hole', levels: ['nudge', 'corner', 'back', 'edge'] },
  { id: 'galaxies', cover: 'shapes', levels: ['whirl', 'egg', 'bar', 'mess', 'edge'] },
  { id: 'gravitational-waves', cover: 'pair', levels: ['first', 'light', 'quiet', 'noise'] },
  { id: 'neutrinos', cover: 'ice', levels: ['clear', 'below', 'noise', 'faint'] },
  { id: 'matter', cover: 'share', levels: ['naive', 'flat', 'dwarf', 'bright'] },
  { id: 'big-bang', cover: 'glow', levels: ['nuclei', 'clear', 'stars', 'home'] },
  { id: 'how-we-know', cover: 'lines', levels: ['common', 'sun', 'galaxy', 'both'] },
];
