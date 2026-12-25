import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  galaxies: source('NASA: Galaxies', 'https://science.nasa.gov/universe/galaxies/'),
  howBig: source('NASA: Our Milky Way: how big is space?', 'https://science.nasa.gov/universe/exoplanets/our-milky-way-galaxy-how-big-is-space/'),
  andromeda: source('NASA: Hubble casts doubt on certainty of galactic collision', 'https://science.nasa.gov/missions/hubble/apocalypse-when-hubble-casts-doubt-on-certainty-of-galactic-collision/'),
  time: source('NASA: Time travel, observing cosmic history', 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/time-travel-observing-cosmic-history/'),
  dots: source('Quanta Magazine: Astronomers spar over little red dots', 'https://www.quantamagazine.org/black-holes-or-black-hole-stars-astronomers-spar-over-webb-telescopes-little-red-dots-20260914/'),
  architectureGalaxy: source('OpenStax Astronomy: The Architecture of the Galaxy', 'https://openstax.org/books/astronomy-2e/pages/25-1-the-architecture-of-the-galaxy'),
  galaxyMergers: source('OpenStax Astronomy: Galaxy Mergers and Active Galactic Nuclei', 'https://openstax.org/books/astronomy-2e/pages/28-2-galaxy-mergers-and-active-galactic-nuclei'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'galaxies',
  stops: [
    {
      id: 'milky', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('milky-stars', S.howBig, 'shout', 'left'),
        on25('milky-why', S.architectureGalaxy, 'why', 'right'),
        piece('milky-size', S.galaxies, 'number', 'right'),
        piece('milky-arc', S.galaxies, 'arc', 'right'),
      ],
      more: MORE.milky,
    },
    {
      id: 'shapes', toy: { kind: 'dial', start: 0.5 },
      pieces: [
        piece('shapes-sizes', S.galaxies, 'shout', 'right'),
        on25('shapes-why', S.galaxyMergers, 'why', 'left'),
        piece('shapes-three', S.galaxies, 'steps', 'left'),
      ],
      more: MORE.shapes,
    },
    {
      id: 'meet', toy: { kind: 'press', lasts: 18 },
      pieces: [
        piece('meet-chance', S.andromeda, 'shout', 'left', { open: true, found: '2025-06-02' }),
        piece('meet-why', S.andromeda, 'why', 'right'),
        piece('meet-after', S.andromeda, 'question', 'right'),
      ],
      more: MORE.meet,
    },
    {
      id: 'deep', toy: { kind: 'dial', start: 0.4 },
      pieces: [
        piece('deep-crowds', S.galaxies, 'shout', 'right'),
        piece('deep-why', S.time, 'why', 'left'),
        piece('deep-count', S.howBig, 'number', 'left'),
      ],
      more: MORE.deep,
    },
    {
      id: 'dots', toy: { kind: 'press', lasts: 11 },
      pieces: [
        piece('dots-what', S.dots, 'shout', 'left', { open: true }),
        piece('dots-why', S.dots, 'why', 'right'),
        piece('dots-ideas', S.dots, 'steps', 'right'),
      ],
      more: MORE.dots,
    },
  ],
  gameFact: fact('sorter-real', S.galaxies),
};
