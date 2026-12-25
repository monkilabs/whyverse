import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'neutrinos',
  stops: [
    {
      id: 'through',
      toy: { kind: 'press', lasts: 8 },
      pieces: [
        piece('through-count', S.doe, 'shout', 'left'),
        piece('through-lead', S.fermilab, 'question', 'right'),
        piece('through-most', S.doe, 'aside', 'right'),
      ],
      more: MORE.through,
    },
    {
      id: 'sun',
      toy: { kind: 'dial', start: 0.55 },
      pieces: [
        piece('sun-core', S.doe, 'shout', 'left'),
        piece('sun-flux', S.nobel15, 'number', 'right'),
        piece('sun-missing', S.nobel15, 'question', 'right'),
      ],
      more: MORE.sun,
    },
    {
      id: 'change',
      toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('change-three', S.fermilab, 'shout', 'left'),
        piece('change-mass', S.nobel15, 'warn', 'right'),
        piece('change-tank', S.nobel15, 'aside', 'right'),
      ],
      more: MORE.change,
    },
    {
      id: 'ice',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('ice-cube', S.wisconsin, 'number', 'left'),
        piece('ice-blue', S.wisconsin, 'question', 'right'),
        piece('ice-deep', S.courier, 'aside', 'right'),
      ],
      more: MORE.ice,
    },
    {
      id: 'far',
      toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('far-bert', S.courier, 'shout', 'left'),
        piece('far-galaxy', S.ngc, 'question', 'right', { open: true }),
        piece('far-1987', S.sn1987, 'warn', 'left'),
        piece('far-prize', S.nobel26, 'aside', 'right', { found: '2026-10-06' }),
      ],
      more: MORE.far,
    },
  ],
  gameFact: fact('game-way', S.osti),
};
