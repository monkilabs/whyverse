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
        piece('zero-why', S.resistivityResistance, 'why', 'right'),
        piece('zero-years', S.dense, 'number', 'right'),
        piece('zero-mercury', S.chem, 'aside', 'right'),
      ],
      more: MORE.zero,
    },
    {
      id: 'pairs',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('pairs-pair', S.naru, 'shout', 'right'),
        piece('pairs-why', S.superconductivity, 'why', 'left'),
        piece('pairs-late', S.tribune, 'question', 'left'),
      ],
      more: MORE.pairs,
    },
    {
      id: 'float',
      toy: { kind: 'dial', start: 0.05 },
      pieces: [
        piece('float-out', S.ucf, 'shout', 'left'),
        piece('float-why', S.doeSuper, 'why', 'right'),
        piece('float-use', S.ebsco, 'question', 'right'),
      ],
      more: MORE.float,
    },
    {
      id: 'race',
      toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('race-ceramic', S.tribune, 'shout', 'right'),
        piece('race-why', S.nobel87, 'why', 'left'),
        piece('race-room', S.naru, 'warn', 'left', { open: true }),
      ],
      more: MORE.race,
    },
  ],
  gameFact: fact('game-limits', S.room),
};
