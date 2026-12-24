import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  blocks: source('NASA: Building blocks of the universe', 'https://science.nasa.gov/universe/overview/building-blocks/'),
  dark: source('NASA: Dark matter', 'https://science.nasa.gov/dark-matter/'),
  cern: source('CERN: Dark matter', 'https://home.cern/science/physics/dark-matter/'),
  runaway: source('NASA: Discovering a runaway universe', 'https://science.nasa.gov/mission/hubble/science/science-highlights/discovering-a-runaway-universe/'),
  desi: source('Berkeley Lab: DESI completes its 3D map of the universe', 'https://newscenter.lbl.gov/2026/04/15/desi-completes-planned-3d-map-of-the-universe-and-continues-exploring/'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'matter',
  stops: [
    {
      id: 'share', toy: { kind: 'press', lasts: 9.5 },
      pieces: [
        piece('share-dark', S.blocks, 'shout', 'left'),
        piece('share-us', S.blocks, 'number', 'right'),
        piece('share-aside', S.blocks, 'aside', 'right'),
      ],
      more: MORE.share,
    },
    {
      id: 'dark', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('dark-rubin', S.dark, 'shout', 'right'),
        piece('dark-six', S.cern, 'number', 'left'),
        piece('dark-what', S.cern, 'question', 'left'),
      ],
      more: MORE.dark,
    },
    {
      id: 'web', toy: { kind: 'dial', start: 0.85 },
      pieces: [
        piece('web-shape', S.dark, 'shout', 'left'),
        piece('web-who', S.dark, 'question', 'right'),
      ],
      more: MORE.web,
    },
    {
      id: 'push', toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('push-faster', S.runaway, 'shout', 'right'),
        piece('push-raisin', S.runaway, 'aside', 'left'),
        piece('push-nobel', S.runaway, 'question', 'left'),
      ],
      more: MORE.push,
    },
    {
      id: 'doubt', toy: { kind: 'press', lasts: 5 },
      pieces: [
        piece('doubt-map', S.desi, 'shout', 'left', { found: '2026-04-15' }),
        piece('doubt-weak', S.desi, 'warn', 'right', { open: true }),
      ],
      more: MORE.doubt,
    },
  ],
  gameFact: fact('puzzle-real', S.dark),
};
