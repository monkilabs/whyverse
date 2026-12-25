import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  photons: source('US Department of Energy: Photons', 'https://www.energy.gov/science/doe-explainsphotons'),
  matter: source('NASA Webb: Light and matter', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-light-and-matter/'),
  levels: source('US Department of Energy: Quantum mechanics', 'https://www.energy.gov/science/doe-explainsquantum-mechanics'),
  jump: source('NASA Webb: How absorption and emission spectra work', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-how-absorption-and-emission-spectra-work/'),
  tech: source('Caltech: Quantum technology', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-technology'),
  photoelectricEffect: source('OpenStax University Physics: Photoelectric Effect', 'https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect'),
  electromagneticSpectrum: source('OpenStax Astronomy: The Electromagnetic Spectrum', 'https://openstax.org/books/astronomy-2e/pages/5-2-the-electromagnetic-spectrum'),
  deBroglie: source('OpenStax University Physics: De Broglie’s Matter Waves', 'https://openstax.org/books/university-physics-volume-3/pages/6-5-de-broglies-matter-waves'),
  lasers: source('OpenStax University Physics: Lasers', 'https://openstax.org/books/university-physics-volume-3/pages/8-6-lasers'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'light',
  stops: [
    {
      id: 'drops', toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('drops-what', S.photons, 'shout', 'left'),
        on25('drops-why', S.photoelectricEffect, 'why', 'right'),
        piece('drops-dim', S.photons, 'question', 'right'),
      ],
      more: MORE.drops,
    },
    {
      id: 'energy', toy: { kind: 'dial', start: 0.15 },
      pieces: [
        piece('energy-blue', S.matter, 'shout', 'right'),
        on25('energy-why', S.electromagneticSpectrum, 'why', 'left'),
        piece('energy-family', S.matter, 'steps', 'left'),
      ],
      more: MORE.energy,
    },
    {
      id: 'ladder', toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('ladder-steps', S.levels, 'shout', 'left'),
        piece('ladder-exact', S.jump, 'question', 'left'),
        on25('ladder-why', S.deBroglie, 'why', 'right'),
        piece('ladder-colour', S.jump, 'plain', 'right'),
      ],
      more: MORE.ladder,
    },
    {
      id: 'laser', toy: { kind: 'press', lasts: 30 },
      pieces: [
        piece('laser-how', S.tech, 'shout', 'right'),
        on25('laser-why', S.lasers, 'why', 'left'),
      ],
      more: MORE.laser,
    },
  ],
  gameFact: fact('step-real', S.jump),
};
