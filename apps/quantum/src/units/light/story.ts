import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  photons: source('US Department of Energy: Photons', 'https://www.energy.gov/science/doe-explainsphotons'),
  five: source('NIST: 5 concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  matter: source('NASA Webb: Light and matter', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-light-and-matter/'),
  levels: source('US Department of Energy: Quantum mechanics', 'https://www.energy.gov/science/doe-explainsquantum-mechanics'),
  jump: source('NASA Webb: How absorption and emission spectra work', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-how-absorption-and-emission-spectra-work/'),
  tech: source('Caltech: Quantum technology', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-technology'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'light',
  stops: [
    {
      id: 'drops', toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('drops-what', S.photons, 'shout', 'right'),
        piece('drops-dim', S.photons, 'question', 'left'),
        piece('drops-both', S.five, 'aside', 'right'),
      ],
      more: MORE.drops,
    },
    {
      id: 'energy', toy: { kind: 'dial', start: 0.15 },
      pieces: [
        piece('energy-blue', S.matter, 'shout', 'left'),
        piece('energy-family', S.matter, 'steps', 'right'),
      ],
      more: MORE.energy,
    },
    {
      id: 'ladder', toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('ladder-steps', S.levels, 'shout', 'right'),
        piece('ladder-exact', S.jump, 'question', 'left'),
        piece('ladder-colour', S.jump, 'plain', 'left'),
      ],
      more: MORE.ladder,
    },
    {
      id: 'laser', toy: { kind: 'press', lasts: 30 },
      pieces: [
        piece('laser-how', S.tech, 'shout', 'left'),
        piece('laser-many', S.tech, 'question', 'right'),
      ],
      more: MORE.laser,
    },
  ],
  gameFact: fact('step-real', S.jump),
};
