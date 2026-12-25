import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'water',
  stops: [
    {
      id: 'ice',
      toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('ice-grows', S.iapws, 'shout', 'left'),
        piece('ice-why', S.thermalExpansion, 'why', 'right'),
        piece('ice-berg', S.npr, 'number', 'right'),
      ],
      more: MORE.ice,
    },
    {
      id: 'melt',
      toy: { kind: 'dial', start: 0.0 },
      pieces: [
        piece('melt-arms', S.calc, 'shout', 'right'),
        piece('melt-why', S.iapws, 'why', 'left'),
        piece('melt-stays', S.calc, 'question', 'left'),
      ],
      more: MORE.melt,
    },
    {
      id: 'boil',
      toy: { kind: 'press', lasts: 8 },
      pieces: [
        piece('boil-five', S.calc, 'number', 'left'),
        piece('boil-why', S.phaseChanges, 'why', 'right'),
        piece('boil-sweat', S.guide, 'question', 'right'),
      ],
      more: MORE.boil,
    },
    {
      id: 'kinds',
      toy: { kind: 'dial', start: 0.0 },
      pieces: [
        piece('kinds-many', S.never, 'shout', 'right'),
        piece('kinds-why', S.phaseChanges, 'why', 'left'),
        piece('kinds-planet', S.never, 'question', 'left', { open: true }),
      ],
      more: MORE.kinds,
    },
  ],
  gameFact: fact('game-heat', S.calc),
};
