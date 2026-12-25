import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  stars: source('NASA: Stars', 'https://science.nasa.gov/universe/stars/'),
  types: source('NASA: Star types', 'https://science.nasa.gov/universe/stars/types/'),
  exostars: source('NASA: What stars host exoplanets?', 'https://science.nasa.gov/exoplanets/stars/'),
  lifeCycles: source('NASA Imagine the Universe: Life cycles of stars', 'https://imagine.gsfc.nasa.gov/educators/lifecycles/LC_main3.html'),
  ask: source('NASA: Ask an astrophysicist', 'https://imagine.gsfc.nasa.gov/ask_astro/stars.html'),
  hR: source('OpenStax Astronomy: The H–R Diagram and the Study of Stellar Evolution', 'https://openstax.org/books/astronomy-2e/pages/21-2-the-h-r-diagram-and-the-study-of-stellar-evolution'),
  electromagneticSpectrum: source('OpenStax Astronomy: The Electromagnetic Spectrum', 'https://openstax.org/books/astronomy-2e/pages/5-2-the-electromagnetic-spectrum'),
  evolutionMain: source('OpenStax Astronomy: Evolution from the Main Sequence to Red Giants', 'https://openstax.org/books/astronomy-2e/pages/22-1-evolution-from-the-main-sequence-to-red-giants'),
  evolutionMassive: source('OpenStax Astronomy: Evolution of Massive Stars: An Explosive Finish', 'https://openstax.org/books/astronomy-2e/pages/23-2-evolution-of-massive-stars-an-explosive-finish'),
  pulsarsDiscovery: source('OpenStax Astronomy: Pulsars and the Discovery of Neutron Stars', 'https://openstax.org/books/astronomy-2e/pages/23-4-pulsars-and-the-discovery-of-neutron-stars'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'stars',
  stops: [
    {
      id: 'cradle', toy: { kind: 'press', lasts: 14 },
      pieces: [
        piece('cradle-birth', S.stars, 'shout', 'left'),
        on25('cradle-why', S.hR, 'why', 'right'),
        piece('cradle-count', S.stars, 'question', 'right'),
      ],
      more: MORE.cradle,
    },
    {
      id: 'colours', toy: { kind: 'dial', start: 0.5 },
      pieces: [
        piece('colours-rule', S.stars, 'shout', 'right'),
        on25('colours-why', S.electromagneticSpectrum, 'why', 'left'),
        piece('colours-mass', S.stars, 'question', 'left'),
        piece('colours-price', S.stars, 'warn', 'left'),
      ],
      more: MORE.colours,
    },
    {
      id: 'dwarf', toy: { kind: 'press', lasts: 4 },
      pieces: [
        piece('dwarf-life', S.types, 'shout', 'left'),
        on25('dwarf-why', S.evolutionMain, 'why', 'right'),
        piece('dwarf-share', S.exostars, 'number', 'right'),
      ],
      more: MORE.dwarf,
    },
    {
      id: 'giant', toy: { kind: 'dial', start: 0.8 },
      pieces: [
        piece('giant-sun', S.ask, 'shout', 'right'),
        on25('giant-why', S.evolutionMain, 'why', 'left'),
        piece('giant-steps', S.types, 'steps', 'left'),
      ],
      more: MORE.giant,
    },
    {
      id: 'nova', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('nova-who', S.types, 'warn', 'left'),
        on25('nova-why', S.evolutionMassive, 'why', 'right'),
        piece('nova-you', S.types, 'shout', 'right'),
      ],
      more: MORE.nova,
    },
    {
      id: 'neutron', toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('neutron-gravity', S.lifeCycles, 'shout', 'right'),
        on25('neutron-why', S.pulsarsDiscovery, 'why', 'left'),
        piece('neutron-size', S.lifeCycles, 'number', 'left'),
        piece('neutron-pulsar', S.types, 'question', 'left'),
      ],
      more: MORE.neutron,
    },
  ],
  gameFact: fact('maker-real', S.stars),
};
