import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'magnets',
  stops: [
    {
      id: 'spins',
      toy: { kind: 'dial', start: 0.12 },
      pieces: [
        piece('spins-tiny', S.basics, 'shout', 'left'),
        piece('spins-hot', S.basics, 'question', 'right'),
        piece('spins-copper', S.ember, 'aside', 'right'),
      ],
      more: MORE.spins,
    },
    {
      id: 'half',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('half-whole', S.basics, 'shout', 'left'),
        piece('half-alone', S.degree, 'question', 'right'),
      ],
      more: MORE.half,
    },
    {
      id: 'patches',
      toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('patches-grow', S.degree, 'shout', 'left'),
        piece('patches-stay', S.degree, 'question', 'right'),
      ],
      more: MORE.patches,
    },
    {
      id: 'earth',
      toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('earth-compass', S.degree, 'shout', 'left'),
        piece('earth-current', S.basics, 'question', 'right'),
      ],
      more: MORE.earth,
    },
  ],
  gameFact: fact('game-needle', S.degree),
};
