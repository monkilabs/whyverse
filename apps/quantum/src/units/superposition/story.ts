import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  quantum: source('Caltech: Quantum physics', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-physics'),
  five: source('NIST: 5 concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  nobel25: source('Nobel Prize in Physics 2025', 'https://www.nobelprize.org/prizes/physics/2025/popular-information/'),
  computing: source('Caltech: Quantum computing', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-computing-computers'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'superposition',
  stops: [
    {
      id: 'coin', toy: { kind: 'press', lasts: 5, again: true },
      pieces: [
        piece('coin-both', S.quantum, 'shout', 'left'),
        piece('coin-look', S.quantum, 'question', 'right'),
        piece('coin-word', S.quantum, 'aside', 'right'),
      ],
      more: MORE.coin,
    },
    {
      id: 'mix', toy: { kind: 'dial', start: 0.5 },
      pieces: [
        piece('mix-ripples', S.quantum, 'shout', 'right'),
        piece('mix-share', S.five, 'warn', 'left'),
      ],
      more: MORE.mix,
    },
    {
      id: 'cat', toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('cat-story', S.nobel25, 'shout', 'left'),
        piece('cat-real', S.nobel25, 'question', 'right'),
        piece('cat-truth', S.nobel25, 'aside', 'right'),
      ],
      more: MORE.cat,
    },
  ],
  gameFact: fact('turn-real', S.computing),
};
