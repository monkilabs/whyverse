import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  nobel22: source('Nobel Prize in Physics 2022', 'https://www.nobelprize.org/prizes/physics/2022/popular-information/'),
  linked: source('Caltech: Entanglement', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/entanglement'),
  crypt: source('Caltech: Quantum cryptography', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-cryptography'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'entanglement',
  stops: [
    {
      id: 'twins', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('twins-grey', S.nobel22, 'shout', 'left'),
        piece('twins-word', S.linked, 'question', 'right'),
      ],
      more: MORE.twins,
    },
    {
      id: 'secret', toy: { kind: 'dial', start: 0 },
      pieces: [
        piece('secret-idea', S.nobel22, 'shout', 'right'),
        piece('secret-bell', S.nobel22, 'question', 'left'),
        piece('secret-nobel', S.nobel22, 'plain', 'left'),
      ],
      more: MORE.secret,
    },
    {
      id: 'far', toy: { kind: 'dial', start: 0.45 },
      pieces: [
        piece('far-any', S.linked, 'shout', 'left'),
        piece('far-call', S.nobel22, 'warn', 'right'),
        piece('far-aside', S.linked, 'aside', 'right'),
      ],
      more: MORE.far,
    },
    {
      id: 'key', toy: { kind: 'press', lasts: 8 },
      pieces: [
        piece('key-how', S.crypt, 'shout', 'right'),
        piece('key-use', S.crypt, 'question', 'left'),
      ],
      more: MORE.key,
    },
  ],
  gameFact: fact('odds-real', S.nobel22),
};
