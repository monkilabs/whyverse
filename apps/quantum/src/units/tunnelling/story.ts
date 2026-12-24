import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  nobel25: source('Nobel Prize in Physics 2025', 'https://www.nobelprize.org/prizes/physics/2025/popular-information/'),
  nobel25a: source('Nobel Prize in Physics 2025: Background', 'https://www.nobelprize.org/uploads/2025/10/advanced-physicsprize2025.pdf'),
  stm: source('IBM: Scanning tunnelling microscope', 'https://www.ibm.com/history/scanning-tunneling-microscope'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'tunnelling',
  stops: [
    {
      id: 'wall', toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('wall-through', S.nobel25, 'shout', 'left'),
        piece('wall-how', S.nobel25, 'question', 'right'),
        piece('wall-you', S.nobel25, 'aside', 'right'),
      ],
      more: MORE.wall,
    },
    {
      id: 'sun', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('sun-cold', S.nobel25a, 'shout', 'right'),
        piece('sun-trick', S.nobel25a, 'question', 'left'),
      ],
      more: MORE.sun,
    },
    {
      id: 'needle', toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('needle-how', S.stm, 'shout', 'left'),
        piece('needle-name', S.stm, 'question', 'right'),
        piece('needle-push', S.stm, 'plain', 'right'),
      ],
      more: MORE.needle,
    },
    {
      id: 'hand', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('hand-circuit', S.nobel25, 'shout', 'right', { found: '2025-10-07' }),
        piece('hand-why', S.nobel25, 'question', 'left'),
      ],
      more: MORE.hand,
    },
  ],
  gameFact: fact('tunnel-real', S.nobel25),
};
