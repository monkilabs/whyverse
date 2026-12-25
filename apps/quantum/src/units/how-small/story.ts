import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  alice: source('CERN: ALICE', 'https://home.cern/science/experiments/alice/'),
  nano: source('National Nanotechnology Initiative: Just how small is “nano”?', 'https://www.nano.gov/about-nanotechnology/just-how-small-is-nano'),
  levels: source('US Department of Energy: Quantum mechanics', 'https://www.energy.gov/science/doe-explainsquantum-mechanics'),
  strong: source('US Department of Energy: The strong force', 'https://www.energy.gov/science/doe-explainsthe-strong-force'),
  glue: source('CERN: The other 99%', 'https://home.cern/other-99/'),
  point: source('CERN: CMS looks deep inside quarks', 'https://home.cern/cms-looks-deep-inside-quarks/'),
  physics: source('CERN: Physics', 'https://home.cern/science/physics/'),
  quantumTunneling: source('OpenStax University Physics: The Quantum Tunneling of Particles through Potential Barriers', 'https://openstax.org/books/university-physics-volume-3/pages/7-6-the-quantum-tunneling-of-particles-through-potential-barriers'),
  nuclearBinding: source('OpenStax University Physics: Nuclear Binding Energy', 'https://openstax.org/books/university-physics-volume-3/pages/10-2-nuclear-binding-energy'),
  particleAccelerators: source('OpenStax University Physics: Particle Accelerators and Detectors', 'https://openstax.org/books/university-physics-volume-3/pages/11-4-particle-accelerators-and-detectors'),
  heisenbergUncertainty: source('OpenStax University Physics: The Heisenberg Uncertainty Principle', 'https://openstax.org/books/university-physics-volume-3/pages/7-2-the-heisenberg-uncertainty-principle'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'how-small',
  stops: [
    {
      id: 'atoms', toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('atoms-all', S.alice, 'shout', 'left'),
        on25('atoms-why', S.quantumTunneling, 'why', 'right'),
        piece('atoms-hair', S.nano, 'question', 'right'),
      ],
      more: MORE.atoms,
    },
    {
      id: 'cloud', toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('cloud-not', S.alice, 'shout', 'right'),
        on25('cloud-why', S.heisenbergUncertainty, 'why', 'left'),
        piece('cloud-shapes', S.levels, 'plain', 'left'),
      ],
      more: MORE.cloud,
    },
    {
      id: 'core', toy: { kind: 'press', lasts: 8.6 },
      pieces: [
        piece('core-size', S.strong, 'number', 'left'),
        piece('core-parts', S.alice, 'plain', 'left'),
        on25('core-why', S.nuclearBinding, 'why', 'right'),
      ],
      more: MORE.core,
    },
    {
      id: 'quarks', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('quarks-three', S.strong, 'shout', 'right'),
        piece('quarks-why', S.glue, 'why', 'left'),
        piece('quarks-mass', S.glue, 'question', 'left'),
      ],
      more: MORE.quarks,
    },
    {
      id: 'end', toy: { kind: 'dial', start: 0.15 },
      pieces: [
        piece('end-point', S.point, 'shout', 'left'),
        on25('end-why', S.particleAccelerators, 'why', 'right'),
        piece('end-aside', S.physics, 'aside', 'right', { open: true }),
      ],
      more: MORE.end,
    },
  ],
  gameFact: fact('zoom-real', S.nano),
};
