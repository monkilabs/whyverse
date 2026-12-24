import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  tests: source('Caltech: Quantum physics experiments', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-physics-experiments'),
  five: source('NIST: 5 concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  single: source('Tonomura and others: Single electrons build up a pattern', 'https://arxiv.org/abs/1211.3493'),
  levels: source('US Department of Energy: Quantum mechanics', 'https://www.energy.gov/science/doe-explainsquantum-mechanics'),
  clumps: source('Nature: Sodium nanoparticles as waves', 'https://www.nature.com/articles/s41586-025-09917-9'),
  vienna: source('University of Vienna: Metal clumps in a quantum state', 'https://www.univie.ac.at/en/news/detail/metal-clumps-in-quantum-state-vienna-research-team-breaks-records'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'double-slit',
  stops: [
    {
      id: 'waves', toy: { kind: 'dial', start: 0.45 },
      pieces: [
        piece('waves-meet', S.tests, 'shout', 'right'),
        piece('waves-word', S.five, 'question', 'left'),
        piece('waves-wait', S.five, 'aside', 'left'),
      ],
      more: MORE.waves,
    },
    {
      id: 'single', toy: { kind: 'press', lasts: 12 },
      pieces: [
        piece('single-story', S.single, 'shout', 'left'),
        piece('single-who', S.tests, 'question', 'right'),
        piece('single-where', S.levels, 'plain', 'right'),
      ],
      more: MORE.single,
    },
    {
      id: 'peek', toy: { kind: 'press', lasts: 40 },
      pieces: [
        piece('peek-gone', S.tests, 'shout', 'right'),
        piece('peek-why', S.five, 'question', 'left'),
      ],
      more: MORE.peek,
    },
    {
      id: 'large', toy: { kind: 'press', lasts: 5 },
      pieces: [
        piece('large-record', S.clumps, 'shout', 'left', { found: '2026-01-21' }),
        piece('large-limit', S.vienna, 'question', 'right'),
      ],
      more: MORE.large,
    },
  ],
  gameFact: fact('stripes-real', S.tests),
};
