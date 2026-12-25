import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'switch',
  stops: [
    {
      id: 'between',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('between-half', S.sim, 'shout', 'left'),
        piece('between-why', S.semiconductorsDoping, 'why', 'right'),
        piece('between-bond', S.sim, 'question', 'right'),
      ],
      more: MORE.between,
    },
    {
      id: 'gate',
      toy: { kind: 'dial', start: 0.2 },
      pieces: [
        piece('gate-tap', S.yahoo, 'shout', 'right'),
        piece('gate-why', S.sim, 'why', 'left'),
        piece('gate-fast', S.limits, 'number', 'left'),
        piece('gate-count', S.sim, 'question', 'left'),
      ],
      more: MORE.gate,
    },
    {
      id: 'chip',
      toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('chip-nail', S.limits, 'shout', 'left'),
        piece('chip-why', S.ibmEuv, 'why', 'right'),
        piece('chip-atoms', S.limits, 'number', 'right'),
      ],
      more: MORE.chip,
    },
    {
      id: 'first',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('first-hand', S.yahoo, 'shout', 'right'),
        piece('first-why', S.pointContact, 'why', 'left'),
        piece('first-hundred', S.orbis, 'question', 'left'),
        piece('first-prize', S.sim, 'aside', 'left'),
      ],
      more: MORE.first,
    },
  ],
  gameFact: fact('game-logic', S.sim),
};
