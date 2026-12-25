import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  nobel25: source('Nobel Prize in Physics 2025', 'https://www.nobelprize.org/prizes/physics/2025/popular-information/'),
  nobel25a: source('Nobel Prize in Physics 2025: Background', 'https://www.nobelprize.org/uploads/2025/10/advanced-physicsprize2025.pdf'),
  stm: source('IBM: Scanning tunnelling microscope', 'https://www.ibm.com/history/scanning-tunneling-microscope'),
  quantumTunneling: source('OpenStax University Physics: The Quantum Tunneling of Particles through Potential Barriers', 'https://openstax.org/books/university-physics-volume-3/pages/7-6-the-quantum-tunneling-of-particles-through-potential-barriers'),
  massEnergy: source('OpenStax Astronomy: Mass, Energy, and the Theory of Relativity', 'https://openstax.org/books/astronomy-2e/pages/16-2-mass-energy-and-the-theory-of-relativity'),
  nobel25c: source('Nobel Prize 2025: Presentation speech', 'https://www.nobelprize.org/prizes/physics/2025/ceremony-speech/'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'tunnelling',
  stops: [
    {
      id: 'wall', toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('wall-through', S.nobel25, 'shout', 'left'),
        on25('wall-why', S.quantumTunneling, 'why', 'right'),
        piece('wall-you', S.nobel25, 'aside', 'right'),
      ],
      more: MORE.wall,
    },
    {
      id: 'sun', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('sun-cold', S.nobel25a, 'shout', 'right'),
        on25('sun-why', S.massEnergy, 'why', 'left'),
      ],
      more: MORE.sun,
    },
    {
      id: 'needle', toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('needle-how', S.stm, 'shout', 'left'),
        on25('needle-why', S.quantumTunneling, 'why', 'right'),
        piece('needle-name', S.stm, 'question', 'right'),
      ],
      more: MORE.needle,
    },
    {
      id: 'hand', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('hand-circuit', S.nobel25, 'shout', 'right', { found: '2025-10-07' }),
        on25('hand-why', S.nobel25c, 'why', 'left'),
        piece('hand-use', S.nobel25, 'question', 'left'),
      ],
      more: MORE.hand,
    },
  ],
  gameFact: fact('tunnel-real', S.nobel25),
};
