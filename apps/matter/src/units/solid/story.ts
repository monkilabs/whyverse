import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'solid',
  stops: [
    {
      id: 'empty',
      toy: { kind: 'dial', start: 0.0 },
      pieces: [
        piece('empty-share', S.solid, 'shout', 'left'),
        piece('empty-why', S.street, 'why', 'right'),
      ],
      more: MORE.empty,
    },
    {
      id: 'push',
      toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('push-hover', S.solid, 'shout', 'right'),
        piece('push-why', S.street, 'why', 'left'),
      ],
      more: MORE.push,
    },
    {
      id: 'seats',
      toy: { kind: 'press', lasts: 1.2, again: true },
      pieces: [
        piece('seats-rule', S.street, 'shout', 'left'),
        piece('seats-why', S.street, 'why', 'right'),
        piece('seats-name', S.nasa, 'aside', 'right'),
      ],
      more: MORE.seats,
    },
    {
      id: 'star',
      toy: { kind: 'dial', start: 0.15 },
      pieces: [
        piece('star-dwarf', S.nasa, 'shout', 'right'),
        piece('star-why', S.deathLow, 'why', 'left'),
        piece('star-you', S.nasa, 'aside', 'left'),
      ],
      more: MORE.star,
    },
  ],
  gameFact: fact('game-seats', S.street),
};
