import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  tech: source('Caltech: Quantum technology', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-technology'),
  second: source('NIST: How do you measure a second?', 'https://www.nist.gov/how-do-you-measure-it/how-do-you-measure-second'),
  clocks: source('NIST: A brief history of atomic time', 'https://www.nist.gov/atomic-clocks/brief-history-atomic-time'),
  computing: source('Caltech: Quantum computing', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-computing-computers'),
  ibm: source('IBM and the University of Chicago, 30 July 2026', 'https://newsroom.ibm.com/2026-07-30-ibm-and-the-university-of-chicago-demonstrate-quantum-advantage,-establishing-trusted-quantum-computation-on-logical-circuits'),
  physics: source('CERN: Physics', 'https://home.cern/science/physics/'),
  quantum: source('Caltech: Quantum physics', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-physics'),
  grover: source('Lov Grover: A fast quantum algorithm for search', 'https://arxiv.org/abs/quant-ph/9605043'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'machines',
  stops: [
    {
      id: 'pocket', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('pocket-where', S.tech, 'shout', 'left'),
        piece('pocket-lamp', S.tech, 'question', 'right'),
        piece('pocket-aside', S.tech, 'aside', 'right'),
      ],
      more: MORE.pocket,
    },
    {
      id: 'clock', toy: { kind: 'press', lasts: 1, again: true },
      pieces: [
        piece('clock-second', S.second, 'shout', 'right'),
        piece('clock-exact', S.clocks, 'number', 'left'),
        piece('clock-use', S.clocks, 'question', 'left'),
      ],
      more: MORE.clock,
    },
    {
      id: 'qubit', toy: { kind: 'dial', start: 0.4 },
      pieces: [
        piece('qubit-what', S.computing, 'shout', 'left'),
        piece('qubit-many', S.computing, 'question', 'right'),
        piece('qubit-shy', S.computing, 'warn', 'right'),
      ],
      more: MORE.qubit,
    },
    {
      id: 'computer', toy: { kind: 'press', lasts: 8 },
      pieces: [
        piece('computer-2026', S.ibm, 'shout', 'right', { found: '2026-07-30', open: true }),
        piece('computer-errors', S.ibm, 'question', 'left'),
        piece('computer-not', S.computing, 'plain', 'left'),
      ],
      more: MORE.computer,
    },
    {
      id: 'open', toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('open-gravity', S.physics, 'shout', 'left', { open: true }),
        piece('open-look', S.quantum, 'question', 'right', { open: true }),
        piece('open-aside', S.physics, 'aside', 'right'),
      ],
      more: MORE.open,
    },
  ],
  gameFact: fact('door-real', S.grover),
};
