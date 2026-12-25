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
        piece('empty-feel', S.solid, 'question', 'right'),
        piece('empty-dust', S.dust, 'aside', 'right'),
      ],
      more: MORE.empty,
    },
    {
      id: 'push',
      toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('push-hover', S.solid, 'shout', 'left'),
        piece('push-harder', S.solid, 'question', 'right'),
      ],
      more: MORE.push,
    },
    {
      id: 'seats',
      toy: { kind: 'press', lasts: 1.2, again: true },
      pieces: [
        piece('seats-rule', S.street, 'shout', 'left'),
        piece('seats-size', S.street, 'question', 'right'),
        piece('seats-name', S.nasa, 'aside', 'right'),
      ],
      more: MORE.seats,
    },
    {
      id: 'star',
      toy: { kind: 'dial', start: 0.15 },
      pieces: [
        piece('star-dwarf', S.nasa, 'shout', 'left'),
        piece('star-you', S.nasa, 'aside', 'right'),
      ],
      more: MORE.star,
    },
  ],
  gameFact: fact('game-seats', S.street),
};
