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
  bandTheory: source('OpenStax University Physics: Band Theory of Solids', 'https://openstax.org/books/university-physics-volume-3/pages/9-5-band-theory-of-solids'),
  googleErrors: source('Google Research: Quantum error correction', 'https://research.google/blog/demonstrating-the-fundamentals-of-quantum-error-correction/'),
  haroche: source('Nobel Prize 2012: The story in plain words', 'https://www.nobelprize.org/prizes/physics/2012/popular-information/'),
  neutral: source('Neutral atom quantum computing: principles and progress', 'https://arxiv.org/abs/2608.05010'),
  gate: source('The first such calculation with two atoms', 'https://arxiv.org/abs/0907.5552'),
  caltech: source('Caltech: 6,100 atoms side by side', 'https://www.pma.caltech.edu/news/caltech-team-sets-record-with-6100-qubit-array'),
  molecule: source('Physics Today: A new kind of very long molecules', 'https://physicstoday.aip.org/news/new-kind-of-ultralong-dimers-are-observed'),
  polaron: source('The experiment that filled a giant with atoms', 'https://arxiv.org/abs/1706.03717'),
  full: source('TU Wien: An atom full of atoms', 'https://www.tuwien.at/en/all-news/news/exotic-state-of-matter-an-atom-full-of-atoms'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');
const { piece: on26 } = checkedOn('2026-12-26');

export const STORY: Story = {
  id: 'machines',
  stops: [
    {
      id: 'pocket', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('pocket-where', S.tech, 'shout', 'left'),
        on25('pocket-why', S.bandTheory, 'why', 'right'),
        piece('pocket-lamp', S.tech, 'question', 'right'),
      ],
      more: MORE.pocket,
    },
    {
      id: 'clock', toy: { kind: 'press', lasts: 1, again: true },
      pieces: [
        piece('clock-second', S.second, 'shout', 'right'),
        piece('clock-why', S.clocks, 'why', 'left'),
        piece('clock-exact', S.clocks, 'number', 'left'),
        piece('clock-use', S.clocks, 'question', 'left'),
      ],
      more: MORE.clock,
    },
    {
      id: 'qubit', toy: { kind: 'dial', start: 0.4 },
      pieces: [
        piece('qubit-what', S.computing, 'shout', 'left'),
        piece('qubit-why', S.grover, 'why', 'right'),
        piece('qubit-shy', S.computing, 'warn', 'right'),
      ],
      more: MORE.qubit,
    },
    {
      id: 'giant', toy: { kind: 'dial', start: 0.625 },
      pieces: [
        on26('giant-what', S.haroche, 'shout', 'right'),
        on26('giant-why', S.neutral, 'why', 'left'),
        on26('giant-hold', S.caltech, 'question', 'left'),
        on26('giant-steps', S.gate, 'steps', 'right'),
      ],
      more: MORE.giant,
    },
    {
      id: 'guests', toy: { kind: 'dial', start: 0.75 },
      pieces: [
        on26('guests-what', S.polaron, 'shout', 'left'),
        on26('guests-why', S.full, 'why', 'right'),
        on26('guests-polaron', S.full, 'number', 'left'),
        on26('guests-one', S.molecule, 'question', 'right'),
      ],
      more: MORE.guests,
    },
    {
      id: 'computer', toy: { kind: 'press', lasts: 8 },
      pieces: [
        piece('computer-2026', S.ibm, 'shout', 'right', { found: '2026-07-30', open: true }),
        on25('computer-why', S.googleErrors, 'why', 'left'),
        piece('computer-not', S.computing, 'plain', 'left'),
      ],
      more: MORE.computer,
    },
    {
      id: 'open', toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('open-gravity', S.physics, 'shout', 'left', { open: true }),
        piece('open-why', S.physics, 'why', 'right', { open: true }),
        piece('open-look', S.quantum, 'question', 'right', { open: true }),
      ],
      more: MORE.open,
    },
  ],
  gameFact: fact('door-real', S.grover),
};
