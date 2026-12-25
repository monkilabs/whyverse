import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  unsure: source('Caltech: The uncertainty principle', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/uncertainty-principle'),
  five: source('NIST: 5 concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  heisenbergUncertainty: source('OpenStax University Physics: The Heisenberg Uncertainty Principle', 'https://openstax.org/books/university-physics-volume-3/pages/7-2-the-heisenberg-uncertainty-principle'),
  quantumParticle: source('OpenStax University Physics: The Quantum Particle in a Box', 'https://openstax.org/books/university-physics-volume-3/pages/7-4-the-quantum-particle-in-a-box'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'uncertainty',
  stops: [
    {
      id: 'trade', toy: { kind: 'dial', start: 0.2 },
      pieces: [
        piece('trade-rule', S.unsure, 'shout', 'left'),
        on25('trade-why', S.heisenbergUncertainty, 'why', 'right'),
        piece('trade-aside', S.unsure, 'aside', 'right'),
      ],
      more: MORE.trade,
    },
    {
      id: 'photo', toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('photo-idea', S.five, 'shout', 'right'),
        piece('photo-why', S.unsure, 'why', 'left'),
      ],
      more: MORE.photo,
    },
    {
      id: 'jail', toy: { kind: 'dial', start: 0.2 },
      pieces: [
        piece('jail-wild', S.unsure, 'shout', 'left'),
        on25('jail-why', S.quantumParticle, 'why', 'right'),
      ],
      more: MORE.jail,
    },
  ],
  gameFact: fact('squeeze-real', S.unsure),
};
