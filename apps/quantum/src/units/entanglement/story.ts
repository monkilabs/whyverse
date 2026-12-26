import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  nobel22: source('Nobel Prize in Physics 2022', 'https://www.nobelprize.org/prizes/physics/2022/popular-information/'),
  linked: source('Caltech: Entanglement', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/entanglement'),
  crypt: source('Caltech: Quantum cryptography', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-cryptography'),
  nistKey: source('NIST: Quantum key distribution', 'https://www.nist.gov/news-events/news/2004/04/background-quantum-key-distribution'),
  networks: source('US Department of Energy: Quantum networks', 'https://www.energy.gov/node/4767277'),
  mirror: source('Two-photon interference: the Hong–Ou–Mandel effect', 'https://arxiv.org/abs/2006.09335'),
  repeater: source('AWS: An illustrated introduction to quantum repeaters', 'https://aws.amazon.com/blogs/quantum-computing/an-illustrated-introduction-to-quantum-networks-and-quantum-repeaters'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');
const { piece: on26 } = checkedOn('2026-12-26');

export const STORY: Story = {
  id: 'entanglement',
  stops: [
    {
      id: 'twins', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('twins-grey', S.nobel22, 'shout', 'left'),
        on25('twins-why', S.nobel22, 'why', 'right'),
        piece('twins-word', S.linked, 'question', 'right'),
      ],
      more: MORE.twins,
    },
    {
      id: 'secret', toy: { kind: 'dial', start: 0 },
      pieces: [
        piece('secret-idea', S.nobel22, 'shout', 'right'),
        on25('secret-why', S.nobel22, 'why', 'left'),
        piece('secret-nobel', S.nobel22, 'plain', 'left'),
      ],
      more: MORE.secret,
    },
    {
      id: 'far', toy: { kind: 'dial', start: 0.45 },
      pieces: [
        piece('far-any', S.linked, 'shout', 'left'),
        piece('far-why', S.linked, 'why', 'right', { open: true }),
        piece('far-call', S.nobel22, 'warn', 'right'),
      ],
      more: MORE.far,
    },
    {
      id: 'key', toy: { kind: 'press', lasts: 8 },
      pieces: [
        piece('key-how', S.crypt, 'shout', 'right'),
        on25('key-why', S.nistKey, 'why', 'left'),
        piece('key-use', S.crypt, 'question', 'left'),
      ],
      more: MORE.key,
    },
    {
      id: 'net', toy: { kind: 'press', lasts: 9 },
      pieces: [
        on26('net-what', S.networks, 'shout', 'left'),
        on26('net-for', S.repeater, 'question', 'left'),
        on26('net-why', S.repeater, 'why', 'right'),
        on26('net-steps', S.mirror, 'steps', 'right'),
      ],
      more: MORE.net,
    },
  ],
  gameFact: fact('odds-real', S.nobel22),
};
