import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'floating',
  stops: [
    {
      id: 'zero',
      toy: { kind: 'dial', start: 0.15 },
      pieces: [
        piece('zero-none', S.chem, 'shout', 'left'),
        piece('zero-years', S.dense, 'number', 'right'),
        piece('zero-mercury', S.chem, 'aside', 'right'),
      ],
      more: MORE.zero,
    },
    {
      id: 'pairs',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('pairs-pair', S.naru, 'shout', 'left'),
        piece('pairs-late', S.tribune, 'question', 'right'),
      ],
      more: MORE.pairs,
    },
    {
      id: 'float',
      toy: { kind: 'dial', start: 0.05 },
      pieces: [
        piece('float-out', S.ucf, 'shout', 'left'),
        piece('float-use', S.ebsco, 'question', 'right'),
      ],
      more: MORE.float,
    },
    {
      id: 'race',
      toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('race-ceramic', S.tribune, 'shout', 'left'),
        piece('race-room', S.naru, 'warn', 'right', { open: true }),
      ],
      more: MORE.race,
    },
  ],
  gameFact: fact('game-limits', S.room),
};
