import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'climbing',
  stops: [
    {
      id: 'cup',
      toy: { kind: 'dial', start: 0.9 },
      pieces: [
        piece('cup-climb', S.leaks, 'shout', 'left'),
        piece('cup-water', S.ftl, 'question', 'right'),
      ],
      more: MORE.cup,
    },
    {
      id: 'leak',
      toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('leak-cracks', S.ftl, 'shout', 'left'),
        piece('leak-nuisance', S.keesom, 'aside', 'right'),
      ],
      more: MORE.leak,
    },
    {
      id: 'whirl',
      toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('whirl-turn', S.world, 'shout', 'left'),
        piece('whirl-who', S.world, 'aside', 'right'),
      ],
      more: MORE.whirl,
    },
    {
      id: 'wave',
      toy: { kind: 'dial', start: 0.15 },
      pieces: [
        piece('wave-grow', S.ftl, 'shout', 'left'),
        piece('wave-kelvin', S.three, 'number', 'right'),
        piece('wave-all', S.nasa, 'question', 'right'),
      ],
      more: MORE.wave,
    },
  ],
  gameFact: fact('game-wave', S.ftl),
};
