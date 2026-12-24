import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  unsure: source('Caltech: The uncertainty principle', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/uncertainty-principle'),
  five: source('NIST: 5 concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  electrons: source('US Department of Energy: Electrons', 'https://www.energy.gov/science/doe-explainselectrons'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'uncertainty',
  stops: [
    {
      id: 'trade', toy: { kind: 'dial', start: 0.2 },
      pieces: [
        piece('trade-rule', S.unsure, 'shout', 'right'),
        piece('trade-who', S.unsure, 'question', 'left'),
        piece('trade-aside', S.unsure, 'aside', 'left'),
      ],
      more: MORE.trade,
    },
    {
      id: 'photo', toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('photo-idea', S.five, 'shout', 'left'),
        piece('photo-but', S.unsure, 'warn', 'right'),
      ],
      more: MORE.photo,
    },
    {
      id: 'jail', toy: { kind: 'dial', start: 0.2 },
      pieces: [
        piece('jail-wild', S.unsure, 'shout', 'right'),
        piece('jail-atoms', S.electrons, 'question', 'left'),
      ],
      more: MORE.jail,
    },
  ],
  gameFact: fact('squeeze-real', S.unsure),
};
