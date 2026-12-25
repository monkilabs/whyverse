import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  quantum: source('Caltech: Quantum physics', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-physics'),
  five: source('NIST: 5 concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  nobel25: source('Nobel Prize in Physics 2025', 'https://www.nobelprize.org/prizes/physics/2025/popular-information/'),
  computing: source('Caltech: Quantum computing', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-computing-computers'),
  waveFunctions: source('OpenStax University Physics: Wave Functions', 'https://openstax.org/books/university-physics-volume-3/pages/7-1-wave-functions'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'superposition',
  stops: [
    {
      id: 'coin', toy: { kind: 'press', lasts: 5, again: true },
      pieces: [
        piece('coin-both', S.quantum, 'shout', 'left'),
        piece('coin-why', S.five, 'why', 'right'),
        piece('coin-look', S.quantum, 'question', 'right'),
      ],
      more: MORE.coin,
    },
    {
      id: 'mix', toy: { kind: 'dial', start: 0.5 },
      pieces: [
        piece('mix-ripples', S.quantum, 'shout', 'right'),
        on25('mix-why', S.waveFunctions, 'why', 'left'),
      ],
      more: MORE.mix,
    },
    {
      id: 'cat', toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('cat-story', S.nobel25, 'shout', 'left'),
        piece('cat-why', S.nobel25, 'why', 'right'),
        piece('cat-real', S.nobel25, 'question', 'right'),
      ],
      more: MORE.cat,
    },
  ],
  gameFact: fact('turn-real', S.computing),
};
