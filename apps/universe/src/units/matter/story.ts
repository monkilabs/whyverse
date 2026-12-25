import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  blocks: source('NASA: Building blocks of the universe', 'https://science.nasa.gov/universe/overview/building-blocks/'),
  dark: source('NASA: Dark matter', 'https://science.nasa.gov/dark-matter/'),
  cern: source('CERN: Dark matter', 'https://home.cern/science/physics/dark-matter/'),
  runaway: source('NASA: Discovering a runaway universe', 'https://science.nasa.gov/mission/hubble/science/science-highlights/discovering-a-runaway-universe/'),
  desi: source('Berkeley Lab: DESI completes its 3D map of the universe', 'https://newscenter.lbl.gov/2026/04/15/desi-completes-planned-3d-map-of-the-universe-and-continues-exploring/'),
  lblRuler: source('Berkeley Lab: New hints that dark energy may evolve', 'https://newscenter.lbl.gov/2025/03/19/new-desi-results-strengthen-hints-that-dark-energy-may-evolve/'),
  cosmicMicrowave: source('OpenStax Astronomy: The Cosmic Microwave Background', 'https://openstax.org/books/astronomy-2e/pages/29-4-the-cosmic-microwave-background'),
  pancake: source('Wikipedia: Zeldovich pancake', 'https://en.wikipedia.org/wiki/Zeldovich_pancake'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'matter',
  stops: [
    {
      id: 'share', toy: { kind: 'press', lasts: 9.5 },
      pieces: [
        piece('share-dark', S.blocks, 'shout', 'left'),
        on25('share-why', S.cosmicMicrowave, 'why', 'right'),
        piece('share-us', S.blocks, 'number', 'right'),
      ],
      more: MORE.share,
    },
    {
      id: 'dark', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('dark-rubin', S.dark, 'shout', 'right'),
        piece('dark-why', S.cern, 'why', 'left'),
        piece('dark-six', S.cern, 'number', 'left'),
      ],
      more: MORE.dark,
    },
    {
      id: 'web', toy: { kind: 'dial', start: 0.85 },
      pieces: [
        piece('web-shape', S.dark, 'shout', 'left'),
        on25('web-why', S.pancake, 'why', 'right'),
      ],
      more: MORE.web,
    },
    {
      id: 'push', toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('push-faster', S.runaway, 'shout', 'right'),
        piece('push-why', S.runaway, 'why', 'left'),
        piece('push-raisin', S.runaway, 'aside', 'left'),
      ],
      more: MORE.push,
    },
    {
      id: 'doubt', toy: { kind: 'press', lasts: 5 },
      pieces: [
        piece('doubt-map', S.desi, 'shout', 'left', { found: '2026-04-15' }),
        on25('doubt-why', S.lblRuler, 'why', 'right'),
        piece('doubt-weak', S.desi, 'warn', 'right', { open: true }),
      ],
      more: MORE.doubt,
    },
  ],
  gameFact: fact('puzzle-real', S.dark),
};
