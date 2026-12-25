import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  tests: source('Caltech: Quantum physics experiments', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-physics-experiments'),
  five: source('NIST: 5 concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  single: source('Tonomura and others: Single electrons build up a pattern', 'https://arxiv.org/abs/1211.3493'),
  clumps: source('Nature: Sodium nanoparticles as waves', 'https://www.nature.com/articles/s41586-025-09917-9'),
  youngS: source('OpenStax University Physics: Young’s Double-Slit Interference', 'https://openstax.org/books/university-physics-volume-3/pages/3-1-youngs-double-slit-interference'),
  waveFunctions: source('OpenStax University Physics: Wave Functions', 'https://openstax.org/books/university-physics-volume-3/pages/7-1-wave-functions'),
  vienna: source('University of Vienna: Metal clumps in a quantum state', 'https://www.univie.ac.at/en/news/detail/metal-clumps-in-quantum-state-vienna-research-team-breaks-records'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'double-slit',
  stops: [
    {
      id: 'waves', toy: { kind: 'dial', start: 0.45 },
      pieces: [
        piece('waves-meet', S.tests, 'shout', 'left'),
        on25('waves-why', S.youngS, 'why', 'right'),
        piece('waves-wait', S.five, 'aside', 'right'),
      ],
      more: MORE.waves,
    },
    {
      id: 'single', toy: { kind: 'press', lasts: 12 },
      pieces: [
        piece('single-story', S.single, 'shout', 'right'),
        piece('single-who', S.tests, 'question', 'right'),
        on25('single-why', S.waveFunctions, 'why', 'left'),
      ],
      more: MORE.single,
    },
    {
      id: 'peek', toy: { kind: 'press', lasts: 40 },
      pieces: [
        piece('peek-gone', S.tests, 'shout', 'left'),
        piece('peek-why', S.five, 'why', 'right'),
      ],
      more: MORE.peek,
    },
    {
      id: 'large', toy: { kind: 'press', lasts: 5 },
      pieces: [
        piece('large-record', S.clumps, 'shout', 'right', { found: '2026-01-21' }),
        piece('large-why', S.vienna, 'why', 'left'),
      ],
      more: MORE.large,
    },
  ],
  gameFact: fact('stripes-real', S.tests),
};
