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
        piece('through-why', S.doe, 'why', 'right'),
        piece('through-lead', S.fermilab, 'question', 'right'),
        piece('through-most', S.doe, 'aside', 'right'),
      ],
      more: MORE.through,
    },
    {
      id: 'sun',
      toy: { kind: 'dial', start: 0.55 },
      pieces: [
        piece('sun-core', S.doe, 'shout', 'right'),
        piece('sun-why', S.solarInterior, 'why', 'left'),
        piece('sun-flux', S.nobel15, 'number', 'left'),
      ],
      more: MORE.sun,
    },
    {
      id: 'change',
      toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('change-three', S.fermilab, 'shout', 'left'),
        piece('change-why', S.timeDilation, 'why', 'right'),
        piece('change-tank', S.nobel15, 'aside', 'right'),
      ],
      more: MORE.change,
    },
    {
      id: 'ice',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('ice-cube', S.wisconsin, 'number', 'right'),
        piece('ice-why', S.wisconsin, 'why', 'left'),
        piece('ice-deep', S.courier, 'aside', 'left'),
      ],
      more: MORE.ice,
    },
    {
      id: 'far',
      toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('far-bert', S.courier, 'shout', 'left'),
        piece('far-1987', S.sn1987, 'warn', 'left'),
        piece('far-why', S.supernovaObservations, 'why', 'right'),
        piece('far-galaxy', S.ngc, 'question', 'right', { open: true }),
      ],
      more: MORE.far,
    },
  ],
  gameFact: fact('game-way', S.osti),
};
